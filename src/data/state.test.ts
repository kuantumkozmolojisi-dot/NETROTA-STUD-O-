import assert from 'node:assert/strict';
import test from 'node:test';
import { createBackupText, parseBackupText, BACKUP_FORMAT } from './backup';
import { DEFAULT_APP_STATE } from './seed';
import { isAppState, mergeAppStates, normalizeAppState } from './state';
import type { AppState } from '../types';

function freshState(): AppState {
  return JSON.parse(JSON.stringify(DEFAULT_APP_STATE)) as AppState;
}

test('accepts the current application state and restores legacy optional fields', () => {
  const legacy = freshState() as unknown as Record<string, unknown>;
  delete legacy.topicNotes;
  delete legacy.reviewProgress;
  delete legacy.questionReviews;

  assert.equal(isAppState(legacy), true);
  const normalized = normalizeAppState(legacy);
  assert.ok(normalized);
  assert.deepEqual(normalized.topicNotes, {});
  assert.deepEqual(normalized.reviewProgress, {});
  assert.deepEqual(normalized.questionReviews, {});
});

test('rejects incomplete or malformed application states', () => {
  assert.equal(isAppState({ profile: {}, topicProgress: {}, completedTests: [] }), false);
  assert.equal(normalizeAppState({ invalid: true }), null);
  assert.equal(parseBackupText('{not-json'), null);
});

test('rejects malformed nested records before backup or cloud state can be applied', () => {
  const invalidQuestion = freshState();
  invalidQuestion.customQuestions = [{ id: 'broken-question' }] as unknown as AppState['customQuestions'];
  assert.equal(normalizeAppState(invalidQuestion), null);

  const invalidTest = freshState();
  invalidTest.completedTests = [{ id: 'broken-test' }] as unknown as AppState['completedTests'];
  assert.equal(normalizeAppState(invalidTest), null);

  const invalidTopicStatus = freshState();
  invalidTopicStatus.topicProgress.topic1 = 'finished' as AppState['topicProgress'][string];
  assert.equal(isAppState(invalidTopicStatus), false);
  assert.equal(parseBackupText(JSON.stringify(invalidQuestion)), null);
});

test('merges local-only and cloud-only progress without dropping either side', () => {
  const local = freshState();
  const remote = freshState();

  local.topicNotes.localTopic = 'Notum cihazda kalmıştı.';
  local.profile.totalStudyMinutes = 45;
  local.completedTests.push({
    id: 'local-test',
    presetTitle: 'Yerel deneme',
    code: 'LOCAL-1',
    track: 'YKS-TYT',
    subject: 'karma',
    date: '2026-12-25',
    durationSeconds: 300,
    totalQuestions: 2,
    correct: 1,
    wrong: 1,
    blank: 0,
    net: 0.75,
    accuracy: 50,
    questionIds: ['q1', 'q2'],
    answers: { q1: 0, q2: 1 },
  });
  remote.topicProgress.remoteTopic = 'tamamlandi';
  remote.profile.totalStudyMinutes = 30;

  const merged = mergeAppStates(local, remote);
  assert.equal(merged.topicNotes.localTopic, 'Notum cihazda kalmıştı.');
  assert.equal(merged.topicProgress.remoteTopic, 'tamamlandi');
  assert.equal(merged.profile.totalStudyMinutes, 45);
  assert.equal(merged.completedTests.some((item) => item.id === 'local-test'), true);
});

test('cloud version wins same-id conflicts while preserving review and error history', () => {
  const local = freshState();
  const remote = freshState();
  local.topicNotes.topic1 = 'Yerel';
  remote.topicNotes.topic1 = 'Bulut';
  local.errorBook.push({
    questionId: 'question-1',
    addedAt: '2026-12-20',
    testTitle: 'Yerel test',
    note: 'Önceki not',
    resolved: false,
    attempts: 2,
  });
  remote.errorBook.push({
    questionId: 'question-1',
    addedAt: '2026-12-21',
    testTitle: 'Bulut test',
    note: '',
    resolved: true,
    attempts: 3,
  });
  local.questionReviews.question1 = 'pending';
  remote.questionReviews.question1 = 'approved';

  const merged = mergeAppStates(local, remote);
  assert.equal(merged.topicNotes.topic1, 'Bulut');
  assert.equal(merged.questionReviews.question1, 'approved');
  assert.equal(merged.errorBook.length, 1);
  assert.equal(merged.errorBook[0].attempts, 3);
  assert.equal(merged.errorBook[0].note, 'Önceki not');
});

test('exports a versioned backup and imports both versioned and legacy files', () => {
  const state = freshState();
  const backupText = createBackupText(state, '2026-12-26T00:00:00.000Z');
  const envelope = JSON.parse(backupText) as { format: string; schemaVersion: number; state: AppState };

  assert.equal(envelope.format, BACKUP_FORMAT);
  assert.equal(envelope.schemaVersion, 1);
  assert.deepEqual(parseBackupText(backupText), state);
  assert.deepEqual(parseBackupText(JSON.stringify(state)), state);
  assert.equal(parseBackupText(JSON.stringify({ format: BACKUP_FORMAT, schemaVersion: 99, state })), null);
});
