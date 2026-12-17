import test from 'node:test';
import assert from 'node:assert/strict';
import { meetingToRequirements } from '../src/lib/meeting.js';

test('sorts a mixed Russian/English meeting note', () => {
  const notes = `
Решили отправлять SMS только для подтверждённых номеров.
Нужно уточнить лимиты SlimLink на batch size?
Риск: внешний сервис может не выдержать пиковую нагрузку.
Action: Иван подготовит контракт API до пятницы.
Просто ремарка без классификации.
`;
  const r = meetingToRequirements({ notes });
  assert.equal(r.decisions.length, 1);
  assert.equal(r.openQuestions.length, 1);
  assert.equal(r.risks.length, 1);
  assert.equal(r.actionItems.length, 1);
  assert.equal(r.unclassified.length, 1);
});

test('empty notes produce empty buckets', () => {
  const r = meetingToRequirements({ notes: '' });
  assert.deepEqual(r.decisions, []);
  assert.deepEqual(r.unclassified, []);
});
