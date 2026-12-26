import type { PersistedExamSession } from '../types';

export function remainingExamSeconds(snapshot: PersistedExamSession, now = Date.now()): number {
  if (snapshot.paused || snapshot.session.mode !== 'sinav' || !snapshot.deadlineAt) {
    return Math.max(0, Math.floor(snapshot.secondsLeft));
  }
  return Math.max(0, Math.ceil((snapshot.deadlineAt - now) / 1000));
}

export function safeQuestionIndex(index: number, questionCount: number): number {
  if (questionCount <= 0) return 0;
  return Math.min(Math.max(0, Math.floor(index || 0)), questionCount - 1);
}

export function isRecoverableExamSession(value: unknown): value is PersistedExamSession {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<PersistedExamSession>;
  return Boolean(
    typeof candidate.sessionId === 'string' &&
    candidate.session &&
    Array.isArray(candidate.session.questions) &&
    candidate.session.questions.length > 0 &&
    typeof candidate.currentIndex === 'number' &&
    candidate.answers && typeof candidate.answers === 'object' &&
    candidate.flagged && typeof candidate.flagged === 'object' &&
    typeof candidate.secondsLeft === 'number' &&
    typeof candidate.updatedAt === 'string',
  );
}

export function checkpointFingerprint(snapshot: PersistedExamSession): string {
  const sortEntries = (value: Record<string, unknown>) =>
    Object.entries(value).sort(([left], [right]) => left.localeCompare(right));
  return JSON.stringify({
    sessionId: snapshot.sessionId,
    currentIndex: snapshot.currentIndex,
    answers: sortEntries(snapshot.answers),
    flagged: sortEntries(snapshot.flagged),
    secondsLeft: snapshot.secondsLeft,
    elapsedSeconds: snapshot.elapsedSeconds,
    questionDurations: sortEntries(snapshot.questionDurations),
    paused: snapshot.paused,
    deadlineAt: snapshot.deadlineAt,
  });
}
