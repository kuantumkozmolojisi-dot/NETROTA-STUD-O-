import assert from 'node:assert/strict';
import test from 'node:test';
import { QUESTION_BANK } from './questions';
import { auditQuestionBank } from './quality';
import { DEFAULT_APP_STATE } from './seed';
import { normalizeWeeklyHistory, recordStudyActivity } from './metrics';
import { mergeAppStates, isValidQuestion } from './state';

test('active question bank contains only structurally valid questions', () => {
  const audit = auditQuestionBank(QUESTION_BANK);
  assert.equal(audit.errors.length, 0, audit.errors.join('\n'));
  assert.ok(audit.total >= 200, `Expected at least 200 questions, got ${audit.total}`);
});

test('question identifiers are unique and answer positions are balanced by exam', () => {
  const audit = auditQuestionBank(QUESTION_BANK);
  assert.equal(audit.errors.length, 0, audit.errors.join('\n'));
  for (const counts of Object.values(audit.answerPositions)) {
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, counts.join('/'));
  }
});

test('the percentage-change question uses the value derived by its explanation', () => {
  const question = QUESTION_BANK.find((item) => item.id === 'q-exp-001');
  assert.ok(question);
  assert.equal(question.options[question.correctIndex], '500');
  assert.match(question.explanation, /x=500/);
});

test('each generated author-work question has five choices and one valid key', () => {
  const authorQuestions = QUESTION_BANK.filter((item) => item.id.startsWith('q-yazar-'));
  assert.equal(authorQuestions.length, 100);
  for (const question of authorQuestions) {
    assert.equal(question.options.length, 5, question.id);
    assert.ok(question.correctIndex >= 0 && question.correctIndex < 5, question.id);
    assert.equal(new Set(question.options).size, 5, question.id);
  }
});

test('weekly progress is keyed by calendar date, not weekday label', () => {
  const anchor = new Date(2026, 11, 26, 12, 0, 0);
  const history = normalizeWeeklyHistory([
    { date: '2026-12-20', day: 'Paz', solved: 12, minutes: 25 },
    { date: '2026-12-13', day: 'Paz', solved: 99, minutes: 90 },
  ], anchor);
  assert.equal(history.length, 7);
  assert.equal(history.find((day) => day.date === '2026-12-20')?.solved, 12);
  assert.equal(history.some((day) => day.date === '2026-12-13'), false);
  assert.equal(history[6].date, '2026-12-26');
});

test('blank questions do not increase solved count or restart the study streak', () => {
  const today = new Date(2026, 11, 26, 12, 0, 0);
  const previous = {
    ...DEFAULT_APP_STATE.profile,
    streakDays: 4,
    lastStudyDate: '2026-12-25',
    weeklySolvedHistory: normalizeWeeklyHistory([], today),
  };
  const studied = recordStudyActivity(previous, 3, 20, today);
  assert.equal(studied.streakDays, 5);
  assert.equal(studied.lastStudyDate, '2026-12-26');
  const todayRow = studied.weeklySolvedHistory.find((day) => day.date === '2026-12-26');
  assert.equal(todayRow?.solved, 3);
  assert.equal(todayRow?.minutes, 20);

  const blanksOnly = recordStudyActivity(studied, 0, 0, today);
  assert.equal(blanksOnly.streakDays, 5);
  assert.equal(blanksOnly.weeklySolvedHistory.find((day) => day.date === '2026-12-26')?.solved, 3);
});

test('guest and cloud state merge keeps records that exist on only one side', () => {
  const question = {
    id: 'q-local-merge-test',
    track: 'YKS-TYT' as const,
    subject: 'matematik' as const,
    topicLabel: 'Test',
    difficulty: 'Orta' as const,
    stem: '2 + 2 kaçtır?',
    options: ['1', '2', '4', '5'],
    correctIndex: 2,
    explanation: '2 + 2 = 4.',
    isCustom: true,
  };
  assert.equal(isValidQuestion({ ...question, correctIndex: 9 }), false);
  const local = {
    ...DEFAULT_APP_STATE,
    topicNotes: { local: 'Yerel not' },
    customQuestions: [question],
  };
  const cloud = {
    ...DEFAULT_APP_STATE,
    topicNotes: { cloud: 'Bulut notu' },
  };
  const merged = mergeAppStates(local, cloud);
  assert.equal(merged.topicNotes.local, 'Yerel not');
  assert.equal(merged.topicNotes.cloud, 'Bulut notu');
  assert.equal(merged.customQuestions[0]?.id, question.id);
});
