import assert from 'node:assert/strict';
import { DEFAULT_APP_STATE } from '../src/data/seed';
import { mergeAppStates, mergeExamSessions } from '../src/lib/syncMerge';
import { checkpointFingerprint } from '../src/lib/examRecovery';
import { isRecoverableExamSession, remainingExamSeconds, safeQuestionIndex } from '../src/lib/examRecovery';
import type { PersistedExamSession } from '../src/types';

const local = {
  ...DEFAULT_APP_STATE,
  completedTests: [{ id: 'local-test', presetTitle: 'Local' } as never],
  mockExams: [{ id: 'same', name: 'Local title' } as never],
  topicNotes: { localTopic: 'local note' },
};
const remote = {
  ...DEFAULT_APP_STATE,
  completedTests: [{ id: 'remote-test', presetTitle: 'Remote' } as never],
  mockExams: [{ id: 'same', name: 'Remote title' } as never],
  topicNotes: { remoteTopic: 'remote note' },
};
const merged = mergeAppStates(local, remote);
assert.deepEqual(new Set(merged.completedTests.map((item) => item.id)), new Set(['local-test', 'remote-test']));
assert.deepEqual(merged.topicNotes, { localTopic: 'local note', remoteTopic: 'remote note' });
assert.equal(merged.mockExams[0].name, 'Local title');

const checkpoint: PersistedExamSession = {
  sessionId: 'session-1',
  session: { title: 'Test', code: 'NR-1', track: 'YKS-TYT', subject: 'karma', questions: [{ id: 'q1' } as never, { id: 'q2' } as never], durationMinutes: 30, mode: 'sinav' },
  currentIndex: 99,
  answers: { q1: 2 },
  flagged: { q2: true },
  secondsLeft: 120,
  elapsedSeconds: 1680,
  questionDurations: { q1: 10 },
  paused: false,
  deadlineAt: 1_000_000,
  updatedAt: new Date(1_000_000).toISOString(),
};
assert.equal(remainingExamSeconds(checkpoint, 955_000), 45);
const remoteCheckpoint = { ...checkpoint, currentIndex: 1, answers: { q2: 1 }, updatedAt: new Date(1_001_000).toISOString() };
const combinedCheckpoint = mergeExamSessions(checkpoint, remoteCheckpoint)!;
assert.deepEqual(combinedCheckpoint.answers, { q1: 2, q2: 1 });
assert.equal(combinedCheckpoint.currentIndex, 1);
assert.notEqual(checkpointFingerprint(combinedCheckpoint), checkpointFingerprint(checkpoint));
assert.equal(remainingExamSeconds({ ...checkpoint, paused: true }, 955_000), 120);
assert.equal(safeQuestionIndex(checkpoint.currentIndex, 2), 1);
assert.equal(isRecoverableExamSession(checkpoint), true);
const completedMerge = mergeAppStates(
  { ...DEFAULT_APP_STATE, activeExamSession: null, completedExamSessionIds: ['session-1'], activeExamSessionClearedAt: new Date(2_000_000).toISOString() },
  { ...DEFAULT_APP_STATE, activeExamSession: checkpoint, completedExamSessionIds: [] },
);
assert.equal(completedMerge.activeExamSession, null);
assert.equal(isRecoverableExamSession({ sessionId: 'bad' }), false);
console.log('Recovery/sync regression checks passed.');
