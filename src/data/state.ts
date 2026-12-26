import type {
  AppState,
  CompletedTest,
  DayOfWeek,
  ErrorEntry,
  ExamTrack,
  MockExam,
  Question,
  StudyBlock,
  SubjectId,
  TopicStatus,
  UserProfile,
} from '../types';
import { normalizeWeeklyHistory } from './metrics';

const TRACKS: ExamTrack[] = ['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS'];
const SUBJECTS: SubjectId[] = ['matematik', 'turkce', 'fizik', 'kimya', 'biyoloji', 'tarih', 'cografya', 'edebiyat', 'ingilizce'];
const DAYS: DayOfWeek[] = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const TOPIC_STATUSES: TopicStatus[] = ['baslanmadi', 'calisiliyor', 'tamamlandi', 'tekrar'];

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string';
const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isNonNegativeNumber = (value: unknown): value is number => isFiniteNumber(value) && value >= 0;
const isTrack = (value: unknown): value is ExamTrack => TRACKS.includes(value as ExamTrack);
const isSubject = (value: unknown): value is SubjectId => SUBJECTS.includes(value as SubjectId);
const isSubjectOrMixed = (value: unknown): value is SubjectId | 'karma' => value === 'karma' || isSubject(value);

export function isValidQuestion(value: unknown): value is Question {
  if (!isObject(value)) return false;
  const q = value as Partial<Question>;
  return (
    isText(q.id) && q.id.trim().length > 0 &&
    isTrack(q.track) && isSubject(q.subject) &&
    isText(q.topicLabel) && q.topicLabel.trim().length > 0 &&
    ['Kolay', 'Orta', 'Zor'].includes(String(q.difficulty)) &&
    isText(q.stem) && q.stem.trim().length > 0 &&
    Array.isArray(q.options) && q.options.length >= 4 && q.options.length <= 5 &&
    q.options.every((option) => isText(option) && option.trim().length > 0) &&
    Number.isInteger(q.correctIndex) && (q.correctIndex as number) >= 0 &&
    (q.correctIndex as number) < q.options.length &&
    isText(q.explanation) && q.explanation.trim().length > 0 &&
    (q.topicId === undefined || isText(q.topicId)) &&
    (q.passage === undefined || isText(q.passage)) &&
    (q.isCustom === undefined || typeof q.isCustom === 'boolean')
  );
}

function isCompletedTest(value: unknown): value is CompletedTest {
  if (!isObject(value)) return false;
  const item = value as Partial<CompletedTest>;
  return isText(item.id) && isText(item.presetTitle) && isText(item.code) &&
    isTrack(item.track) && isSubjectOrMixed(item.subject) && isText(item.date) &&
    isNonNegativeNumber(item.durationSeconds) && isNonNegativeNumber(item.totalQuestions) &&
    isNonNegativeNumber(item.correct) && isNonNegativeNumber(item.wrong) &&
    isNonNegativeNumber(item.blank) && isFiniteNumber(item.net) &&
    isNonNegativeNumber(item.accuracy) && Array.isArray(item.questionIds) &&
    item.questionIds.every(isText) && isObject(item.answers) &&
    Object.values(item.answers).every((answer) => answer === undefined || Number.isInteger(answer));
}

function isMockExam(value: unknown): value is MockExam {
  if (!isObject(value)) return false;
  const item = value as Partial<MockExam>;
  return isText(item.id) && isText(item.name) && isText(item.publisher) &&
    isTrack(item.track) && isText(item.date) &&
    isNonNegativeNumber(item.totalCorrect) && isNonNegativeNumber(item.totalWrong) &&
    isNonNegativeNumber(item.totalBlank) && isFiniteNumber(item.totalNet) &&
    Array.isArray(item.subjects) && item.subjects.every((subject) =>
      isObject(subject) && isSubject(subject.subject) &&
      isNonNegativeNumber(subject.correct) && isNonNegativeNumber(subject.wrong) &&
      isNonNegativeNumber(subject.blank) && isFiniteNumber(subject.net),
    ) && (item.note === undefined || isText(item.note));
}

function isErrorEntry(value: unknown): value is ErrorEntry {
  if (!isObject(value)) return false;
  const item = value as Partial<ErrorEntry>;
  return isText(item.questionId) && isText(item.addedAt) && isText(item.testTitle) &&
    (item.selectedIndex === undefined || Number.isInteger(item.selectedIndex)) &&
    isText(item.note) && typeof item.resolved === 'boolean' &&
    isNonNegativeNumber(item.attempts);
}

function isStudyBlock(value: unknown): value is StudyBlock {
  if (!isObject(value)) return false;
  const item = value as Partial<StudyBlock>;
  return isText(item.id) && DAYS.includes(item.day as DayOfWeek) &&
    isSubject(item.subject) && isText(item.title) &&
    isNonNegativeNumber(item.durationMinutes) && isNonNegativeNumber(item.targetQuestions) &&
    typeof item.completed === 'boolean' && isText(item.timeSlot);
}

/** Validates imported/cloud application state before it is allowed into the UI. */
export function isAppState(value: unknown): value is AppState {
  if (!isObject(value)) return false;
  const state = value as Partial<AppState>;
  const profile = state.profile;
  if (!isObject(profile)) return false;

  const validProfile =
    isText(profile.fullName) && isText(profile.email) &&
    ['ogrenci', 'veli', 'koc'].includes(String(profile.role)) &&
    isTrack(profile.targetExam) && isText(profile.targetSchool) &&
    isFiniteNumber(profile.targetNet) && isNonNegativeNumber(profile.dailyQuestionGoal) &&
    isText(profile.examDate) && typeof profile.usePhotoAvatar === 'boolean' &&
    isNonNegativeNumber(profile.streakDays) && isNonNegativeNumber(profile.totalStudyMinutes) &&
    Array.isArray(profile.weeklySolvedHistory) && profile.weeklySolvedHistory.every((entry) =>
      isObject(entry) && DAYS.includes(entry.day as DayOfWeek) &&
      isNonNegativeNumber(entry.solved) && isNonNegativeNumber(entry.minutes) &&
      (entry.date === undefined || (isText(entry.date) && /^\d{4}-\d{2}-\d{2}$/.test(entry.date))),
    ) &&
    (profile.lastStudyDate === undefined || (isText(profile.lastStudyDate) && /^\d{4}-\d{2}-\d{2}$/.test(profile.lastStudyDate))) &&
    ['seal-center', 'tiled-pattern', 'corner-badge', 'off'].includes(String(profile.watermarkStyle)) &&
    isFiniteNumber(profile.watermarkOpacity) && typeof profile.showCornerSeal === 'boolean' &&
    ['light', 'dark'].includes(String(profile.theme));

  return validProfile &&
    isObject(state.topicProgress) &&
    Object.values(state.topicProgress).every((status) => TOPIC_STATUSES.includes(status as TopicStatus)) &&
    isObject(state.topicNotes) && Object.values(state.topicNotes).every(isText) &&
    Array.isArray(state.customQuestions) && state.customQuestions.every(isValidQuestion) &&
    Array.isArray(state.completedTests) && state.completedTests.every(isCompletedTest) &&
    Array.isArray(state.mockExams) && state.mockExams.every(isMockExam) &&
    Array.isArray(state.errorBook) && state.errorBook.every(isErrorEntry) &&
    Array.isArray(state.studyBlocks) && state.studyBlocks.every(isStudyBlock);
}

function mergeById<T>(local: T[], remote: T[], keyOf: (item: T) => string): T[] {
  const map = new Map<string, T>();
  for (const item of local) map.set(keyOf(item), item);
  for (const item of remote) map.set(keyOf(item), item);
  return [...map.values()];
}

function mergeErrorEntries(local: ErrorEntry[], remote: ErrorEntry[]): ErrorEntry[] {
  const map = new Map<string, ErrorEntry>();
  for (const item of [...local, ...remote]) {
    const previous = map.get(item.questionId);
    if (!previous) {
      map.set(item.questionId, item);
      continue;
    }
    const latest = item.addedAt >= previous.addedAt ? item : previous;
    map.set(item.questionId, {
      ...latest,
      note: latest.note || previous.note || item.note,
      attempts: Math.max(previous.attempts, item.attempts),
    });
  }
  return [...map.values()];
}

/**
 * Combines guest/device data with cloud data. Cloud values win for duplicate records;
 * local-only records are retained. Weekly totals use max-per-date to avoid double-counting.
 */
export function mergeAppStates(local: AppState, remote: AppState): AppState {
  const weeklyByDate = new Map<string, UserProfile['weeklySolvedHistory'][number]>();
  for (const item of [...local.profile.weeklySolvedHistory, ...remote.profile.weeklySolvedHistory]) {
    if (!item.date) continue;
    const previous = weeklyByDate.get(item.date);
    weeklyByDate.set(item.date, previous
      ? { ...item, solved: Math.max(previous.solved, item.solved), minutes: Math.max(previous.minutes, item.minutes) }
      : item);
  }

  const localDate = local.profile.lastStudyDate ?? '';
  const remoteDate = remote.profile.lastStudyDate ?? '';
  return {
    ...remote,
    profile: {
      ...local.profile,
      ...remote.profile,
      fullName: remote.profile.fullName && remote.profile.fullName !== 'Öğrenci' ? remote.profile.fullName : local.profile.fullName,
      email: remote.profile.email || local.profile.email,
      streakDays: Math.max(local.profile.streakDays, remote.profile.streakDays),
      totalStudyMinutes: Math.max(local.profile.totalStudyMinutes, remote.profile.totalStudyMinutes),
      lastStudyDate: remoteDate >= localDate ? remoteDate : localDate,
      weeklySolvedHistory: normalizeWeeklyHistory([...weeklyByDate.values()]),
    },
    topicProgress: { ...local.topicProgress, ...remote.topicProgress },
    topicNotes: { ...local.topicNotes, ...remote.topicNotes },
    customQuestions: mergeById(local.customQuestions, remote.customQuestions, (item) => item.id),
    completedTests: mergeById(local.completedTests, remote.completedTests, (item) => item.id),
    mockExams: mergeById(local.mockExams, remote.mockExams, (item) => item.id).sort((a, b) => a.date.localeCompare(b.date)),
    errorBook: mergeErrorEntries(local.errorBook, remote.errorBook),
    studyBlocks: mergeById(local.studyBlocks, remote.studyBlocks, (item) => item.id),
  };
}
