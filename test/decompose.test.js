import test from 'node:test';
import assert from 'node:assert/strict';
import { decomposeBacklog, epicName, storyName } from '../src/lib/decompose.js';

test('names follow the house naming convention', () => {
  assert.equal(epicName('SMS campaigns'), 'Epic: SMS campaigns');
  assert.equal(storyName('CRM Manager', 'launch a campaign'), 'Story: CRM Manager can launch a campaign');
});

test('decomposes an idea into an Epic with nested Stories and Tasks', () => {
  const result = decomposeBacklog({
    summary: 'Let CRM Manager launch SMS campaigns',
    stories: [
      { role: 'CRM Manager', action: 'configure a campaign', value: 'reach the right audience', tasks: ['add SMS campaign type'] },
    ],
  });
  assert.equal(result.epic.name, 'Epic: Let CRM Manager launch SMS campaigns');
  assert.equal(result.stories.length, 1);
  assert.equal(result.stories[0].tasks.length, 1);
  assert.ok(result.stories[0].doc.includes('As a CRM Manager'));
});
