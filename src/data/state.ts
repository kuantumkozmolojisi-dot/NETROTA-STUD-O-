import type { AppState, ErrorEntry } from '../types';
import { DEFAULT_APP_STATE } from './seed';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function isAppState(value: unknown): value is AppState {
  if (!isRecord(value) || !isRecord(value.profile) || !isRecord(value.topicProgress)) return false;

  const profile = value.profile;
  return (
    typeof profile.fullName === 'string' &&
    typeof profile.email === 'string' &&
    ['ogrenci', 'veli', 'koc'].includes(String(profile.role)) &&
    ['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS'].includes(String(profile.targetExam)) &&
    ['light', 'dark'].includes(String(profile.theme)) &&
    Array.isArray(profile.weeklySolvedHistory) &&
    Array.isArray(value.customQuestions) &&
    Array.isArray(value.completedTests) &&
    Array.isArray(value.mockExams) &&
    Array.isArray(value.errorBook) &&
    Array.isArray(value.studyBlocks)
  );
}

/**
 * Restores fields introduced by newer releases while accepting older valid
 * backups. Invalid top-level records are rejected instead of being applied.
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
      weeklySolvedHistory: Array.isArray(profile.weeklySolvedHistory)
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
