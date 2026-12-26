import type { AppState, ErrorEntry } from '../types';
import { DEFAULT_APP_STATE } from './seed';

type UnknownRecord = Record<string, unknown>;

const TRACKS = ['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS'];
const SUBJECTS = ['matematik', 'turkce', 'fizik', 'kimya', 'biyoloji', 'tarih', 'cografya', 'edebiyat', 'ingilizce'];
const DIFFICULTIES = ['Kolay', 'Orta', 'Zor'];
const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const TOPIC_STATUSES = ['baslanmadi', 'calisiliyor', 'tamamlandi', 'tekrar'];
const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isOptionalArray<T>(value: unknown, validate: (item: unknown) => item is T): boolean {
  return value === undefined || (Array.isArray(value) && value.every(validate));
}

function isOptionalStringMap(value: unknown): boolean {
  return value === undefined || (isRecord(value) && Object.values(value).every(isString));
}

function isQuestion(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) && value.id.length > 0 &&
    TRACKS.includes(String(value.track)) &&
    SUBJECTS.includes(String(value.subject)) &&
    isString(value.topicLabel) &&
    DIFFICULTIES.includes(String(value.difficulty)) &&
    isString(value.stem) && value.stem.length >= 10 &&
    isStringArray(value.options) &&
    (value.options.length === 4 || value.options.length === 5) &&
    Number.isInteger(value.correctIndex) &&
    Number(value.correctIndex) >= 0 &&
    Number(value.correctIndex) < value.options.length &&
    isString(value.explanation)
  );
}

function isCompletedTest(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) && value.id.length > 0 &&
    isString(value.presetTitle) &&
    isString(value.code) &&
    TRACKS.includes(String(value.track)) &&
    (SUBJECTS.includes(String(value.subject)) || value.subject === 'karma') &&
    isString(value.date) &&
    ['durationSeconds', 'totalQuestions', 'correct', 'wrong', 'blank', 'net', 'accuracy'].every((key) => isFiniteNumber(value[key])) &&
    isStringArray(value.questionIds) &&
    isRecord(value.answers) &&
    Object.values(value.answers).every((answer) => answer === undefined || Number.isInteger(answer)) &&
    (value.questionDurations === undefined ||
      (isRecord(value.questionDurations) && Object.values(value.questionDurations).every(isFiniteNumber))) &&
    (value.correctAnswers === undefined ||
      (isRecord(value.correctAnswers) && Object.values(value.correctAnswers).every((answer) => Number.isInteger(answer))))
  );
}

function isMockExam(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) && value.id.length > 0 &&
    isString(value.name) &&
    isString(value.publisher) &&
    TRACKS.includes(String(value.track)) &&
    isString(value.date) &&
    ['totalCorrect', 'totalWrong', 'totalBlank', 'totalNet'].every((key) => isFiniteNumber(value[key])) &&
    Array.isArray(value.subjects) &&
    value.subjects.every((entry) =>
      isRecord(entry) &&
      SUBJECTS.includes(String(entry.subject)) &&
      ['correct', 'wrong', 'blank', 'net'].every((key) => isFiniteNumber(entry[key])),
    )
  );
}

function isErrorEntry(value: unknown): value is ErrorEntry {
  return (
    isRecord(value) &&
    isString(value.questionId) &&
    isString(value.addedAt) &&
    isString(value.testTitle) &&
    isString(value.note) &&
    typeof value.resolved === 'boolean' &&
    Number.isInteger(value.attempts) &&
    Number(value.attempts) >= 0
  );
}

function isStudyBlock(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.id) && value.id.length > 0 &&
    DAYS.includes(String(value.day)) &&
    SUBJECTS.includes(String(value.subject)) &&
    isString(value.title) &&
    isFiniteNumber(value.durationMinutes) &&
    isFiniteNumber(value.targetQuestions) &&
    typeof value.completed === 'boolean' &&
    isString(value.timeSlot)
  );
}

function isReviewProgress(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.questionId) &&
    isString(value.dueAt) &&
    isFiniteNumber(value.intervalDays) &&
    isFiniteNumber(value.easeFactor) &&
    Number.isInteger(value.repetitions) &&
    Number(value.repetitions) >= 0
  );
}

function isWeeklyHistory(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every((entry) =>
      isRecord(entry) &&
      DAYS.includes(String(entry.day)) &&
      isFiniteNumber(entry.solved) &&
      isFiniteNumber(entry.minutes),
    )
  );
}

/**
 * Validates nested records as well as the top-level shape. Optional fields
 * introduced in later releases are migrated by normalizeAppState below.
 */
export function isAppState(value: unknown): value is AppState {
  if (!isRecord(value) || !isRecord(value.profile) || !isRecord(value.topicProgress)) return false;
  const profile = value.profile;

  const validProfile = (
    isString(profile.fullName) &&
    isString(profile.email) &&
    ['ogrenci', 'veli', 'koc'].includes(String(profile.role)) &&
    TRACKS.includes(String(profile.targetExam)) &&
    ['light', 'dark'].includes(String(profile.theme)) &&
    (profile.weeklySolvedHistory === undefined || isWeeklyHistory(profile.weeklySolvedHistory)) &&
    (profile.targetNet === undefined || isFiniteNumber(profile.targetNet)) &&
    (profile.dailyQuestionGoal === undefined || isFiniteNumber(profile.dailyQuestionGoal)) &&
    (profile.streakDays === undefined || isFiniteNumber(profile.streakDays)) &&
    (profile.totalStudyMinutes === undefined || isFiniteNumber(profile.totalStudyMinutes)) &&
    (profile.usePhotoAvatar === undefined || typeof profile.usePhotoAvatar === 'boolean') &&
    (profile.showCornerSeal === undefined || typeof profile.showCornerSeal === 'boolean') &&
    (profile.watermarkOpacity === undefined || isFiniteNumber(profile.watermarkOpacity))
  );

  const validTopicProgress = Object.values(value.topicProgress).every((status) => TOPIC_STATUSES.includes(String(status)));
  const validQuestionReviews = value.questionReviews === undefined ||
    (isRecord(value.questionReviews) && Object.values(value.questionReviews).every((status) => REVIEW_STATUSES.includes(String(status))));
  const validReviewProgress = value.reviewProgress === undefined ||
    (isRecord(value.reviewProgress) && Object.values(value.reviewProgress).every(isReviewProgress));

  return (
    validProfile &&
    validTopicProgress &&
    isOptionalStringMap(value.topicNotes) &&
    validQuestionReviews &&
    validReviewProgress &&
    isOptionalArray(value.customQuestions, isQuestion) &&
    isOptionalArray(value.completedTests, isCompletedTest) &&
    isOptionalArray(value.mockExams, isMockExam) &&
    isOptionalArray(value.errorBook, isErrorEntry) &&
    isOptionalArray(value.studyBlocks, isStudyBlock)
  );
}

/**
 * Restores fields introduced by newer releases while accepting older valid
 * backups. Invalid nested records are rejected instead of being applied.
 */
export function normalizeAppState(value: unknown): AppState | null {
  if (!isAppState(value) || !isRecord(value)) return null;

  const source = value as Partial<AppState>;
  const profile = source.profile ?? DEFAULT_APP_STATE.profile;

  return {
    ...DEFAULT_APP_STATE,
    ...source,
    profile: {
      ...DEFAULT_APP_STATE.profile,
      ...profile,
      weeklySolvedHistory: isWeeklyHistory(profile.weeklySolvedHistory)
        ? profile.weeklySolvedHistory
        : DEFAULT_APP_STATE.profile.weeklySolvedHistory,
    },
    topicProgress: { ...DEFAULT_APP_STATE.topicProgress, ...(source.topicProgress ?? {}) },
    topicNotes: isRecord(source.topicNotes)
      ? { ...DEFAULT_APP_STATE.topicNotes, ...source.topicNotes }
      : { ...DEFAULT_APP_STATE.topicNotes },
    reviewProgress: isRecord(source.reviewProgress)
      ? { ...DEFAULT_APP_STATE.reviewProgress, ...source.reviewProgress }
      : { ...DEFAULT_APP_STATE.reviewProgress },
    questionReviews: isRecord(source.questionReviews)
      ? { ...DEFAULT_APP_STATE.questionReviews, ...source.questionReviews }
      : { ...DEFAULT_APP_STATE.questionReviews },
    customQuestions: Array.isArray(source.customQuestions) ? source.customQuestions : [],
    completedTests: Array.isArray(source.completedTests) ? source.completedTests : [],
    mockExams: Array.isArray(source.mockExams) ? source.mockExams : [],
    errorBook: Array.isArray(source.errorBook) ? source.errorBook : [],
    studyBlocks: Array.isArray(source.studyBlocks) ? source.studyBlocks : [],
  };
}

function mergeById<T extends { id: string }>(localItems: T[], remoteItems: T[]): T[] {
  const records = new Map<string, T>();
  for (const item of localItems) records.set(item.id, item);
  for (const item of remoteItems) records.set(item.id, item);
  return [...records.values()];
}

function mergeErrorBook(localItems: ErrorEntry[], remoteItems: ErrorEntry[]): ErrorEntry[] {
  const records = new Map<string, ErrorEntry>();
  for (const item of localItems) records.set(item.questionId, item);
  for (const item of remoteItems) {
    const previous = records.get(item.questionId);
    records.set(item.questionId, previous
      ? {
          ...previous,
          ...item,
          note: item.note || previous.note,
          attempts: Math.max(previous.attempts, item.attempts),
        }
      : item);
  }
  return [...records.values()];
}

/**
 * Merges device and account progress without dropping local-only records.
 * For records with the same id, the cloud snapshot wins; profile totals use
 * max values because the current schema has no per-event timestamps.
 */
export function mergeAppStates(localInput: AppState, remoteInput: AppState): AppState {
  const local = normalizeAppState(localInput) ?? DEFAULT_APP_STATE;
  const remote = normalizeAppState(remoteInput) ?? DEFAULT_APP_STATE;
  const weeklySolvedHistory = DEFAULT_APP_STATE.profile.weeklySolvedHistory.map((day) => {
    const localDay = local.profile.weeklySolvedHistory.find((item) => item.day === day.day);
    const remoteDay = remote.profile.weeklySolvedHistory.find((item) => item.day === day.day);
    return {
      day: day.day,
      solved: Math.max(localDay?.solved ?? 0, remoteDay?.solved ?? 0),
      minutes: Math.max(localDay?.minutes ?? 0, remoteDay?.minutes ?? 0),
    };
  });

  return {
    ...remote,
    profile: {
      ...local.profile,
      ...remote.profile,
      fullName: remote.profile.fullName && remote.profile.fullName !== 'Öğrenci'
        ? remote.profile.fullName
        : local.profile.fullName,
      email: remote.profile.email || local.profile.email,
      streakDays: Math.max(local.profile.streakDays, remote.profile.streakDays),
      totalStudyMinutes: Math.max(local.profile.totalStudyMinutes, remote.profile.totalStudyMinutes),
      weeklySolvedHistory,
    },
    topicProgress: { ...local.topicProgress, ...remote.topicProgress },
    topicNotes: { ...local.topicNotes, ...remote.topicNotes },
    reviewProgress: { ...local.reviewProgress, ...remote.reviewProgress },
    questionReviews: { ...local.questionReviews, ...remote.questionReviews },
    customQuestions: mergeById(local.customQuestions, remote.customQuestions),
    completedTests: mergeById(local.completedTests, remote.completedTests),
    mockExams: mergeById(local.mockExams, remote.mockExams).sort((a, b) => a.date.localeCompare(b.date)),
    errorBook: mergeErrorBook(local.errorBook, remote.errorBook),
    studyBlocks: mergeById(local.studyBlocks, remote.studyBlocks),
  };
}
