import assert from 'node:assert/strict';
import test from 'node:test';
import { QUESTION_BANK } from './questions';
import { auditQuestionBank } from './quality';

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
