import type { AppState, PersistedExamSession } from '../types';

type Row = Record<string, unknown>;

function mergeRows<T extends object>(local: T[], remote: T[], key: keyof T): T[] {
  const merged = new Map<string, T>();
  for (const row of remote) {
    const id = String((row as unknown as Row)[String(key)] ?? JSON.stringify(row));
    merged.set(id, row);
  }
  for (const row of local) {
    const id = String((row as Row)[String(key)] ?? JSON.stringify(row));
    const previous = merged.get(id);
    merged.set(id, previous ? { ...previous, ...row } : row);
  }
  return [...merged.values()];
}

export function mergeExamSessions(local: PersistedExamSession | null, remote: PersistedExamSession | null) {
  if (!local) return remote;
  if (!remote) return local;
  if (local.sessionId !== remote.sessionId) {
    return Date.parse(local.updatedAt) >= Date.parse(remote.updatedAt) ? local : remote;
  }
  const latest = Date.parse(local.updatedAt) >= Date.parse(remote.updatedAt) ? local : remote;
  return {
    ...remote,
    ...local,
    session: latest.session,
    currentIndex: Math.max(local.currentIndex, remote.currentIndex),
    answers: { ...remote.answers, ...local.answers },
    flagged: { ...remote.flagged, ...local.flagged },
    questionDurations: Object.fromEntries(
      [...new Set([...Object.keys(remote.questionDurations), ...Object.keys(local.questionDurations)])]
        .map((id) => [id, Math.max(remote.questionDurations[id] ?? 0, local.questionDurations[id] ?? 0)]),
    ),
    secondsLeft: Math.min(local.secondsLeft, remote.secondsLeft),
    elapsedSeconds: Math.max(local.elapsedSeconds, remote.elapsedSeconds),
    deadlineAt: local.deadlineAt && remote.deadlineAt
      ? Math.min(local.deadlineAt, remote.deadlineAt)
      : local.deadlineAt ?? remote.deadlineAt,
    updatedAt: latest.updatedAt,
  };
}

/** Lossless union for independent records; conflicting scalar fields prefer local,
 * while both complete snapshots remain available in the server conflict archive. */
export function mergeAppStates(local: AppState, remote: AppState): AppState {
  const mergedErrorBook = mergeRows(local.errorBook, remote.errorBook, 'questionId').map((entry) => {
    const left = local.errorBook.find((item) => item.questionId === entry.questionId);
    const right = remote.errorBook.find((item) => item.questionId === entry.questionId);
    return {
      ...entry,
      attempts: Math.max(left?.attempts ?? 0, right?.attempts ?? 0),
      resolved: Boolean(left?.resolved || right?.resolved),
    };
  });
  return {
    ...remote,
    ...local,
    profile: {
      ...remote.profile,
      ...local.profile,
      totalStudyMinutes: Math.max(local.profile.totalStudyMinutes, remote.profile.totalStudyMinutes),
    },
    topicProgress: { ...remote.topicProgress, ...local.topicProgress },
    topicNotes: { ...remote.topicNotes, ...local.topicNotes },
    reviewProgress: { ...remote.reviewProgress, ...local.reviewProgress },
    questionReviews: { ...remote.questionReviews, ...local.questionReviews },
    customQuestions: mergeRows(local.customQuestions as unknown as Row[], remote.customQuestions as unknown as Row[], 'id') as unknown as AppState['customQuestions'],
    completedTests: mergeRows(local.completedTests as unknown as Row[], remote.completedTests as unknown as Row[], 'id') as unknown as AppState['completedTests'],
    mockExams: mergeRows(local.mockExams as unknown as Row[], remote.mockExams as unknown as Row[], 'id') as unknown as AppState['mockExams'],
    errorBook: mergedErrorBook,
    studyBlocks: mergeRows(local.studyBlocks as unknown as Row[], remote.studyBlocks as unknown as Row[], 'id') as unknown as AppState['studyBlocks'],
    completedExamSessionIds: [...new Set([...(remote.completedExamSessionIds ?? []), ...(local.completedExamSessionIds ?? [])])],
    activeExamSession: (() => {
      const mergedSession = mergeExamSessions(local.activeExamSession, remote.activeExamSession);
      const clearTimes = [local.activeExamSessionClearedAt, remote.activeExamSessionClearedAt]
        .filter((value): value is string => Boolean(value))
        .map((value) => Date.parse(value));
      const newestClear = clearTimes.length ? Math.max(...clearTimes) : 0;
      if (mergedSession && (local.completedExamSessionIds ?? []).includes(mergedSession.sessionId)) return null;
      if (mergedSession && (remote.completedExamSessionIds ?? []).includes(mergedSession.sessionId)) return null;
      if (newestClear && (!mergedSession || newestClear >= Date.parse(mergedSession.updatedAt))) return null;
      return mergedSession;
    })(),
    activeExamSessionClearedAt: [local.activeExamSessionClearedAt, remote.activeExamSessionClearedAt]
      .filter((value): value is string => Boolean(value))
      .sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null,
  };
}
