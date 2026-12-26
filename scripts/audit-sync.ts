import assert from 'node:assert/strict';
import { DEFAULT_APP_STATE } from '../src/data/seed';
import { mergeAppStates } from '../src/lib/syncMerge';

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
console.log('Sync merge checks passed: independent records retained; local conflict precedence deterministic.');
