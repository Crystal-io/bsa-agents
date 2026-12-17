import test from 'node:test';
import assert from 'node:assert/strict';
import { detectType, reviewRequirement } from '../src/lib/review.js';

test('detects a Story from its header', () => {
  assert.equal(detectType('# Story: do a thing\n\n## 1. User Story\nAs a user, I want X, so that Y.'), 'story');
});

test('detects a Story from the As-a sentence alone', () => {
  assert.equal(detectType('As a CRM Manager,\nI want to create a segment,\nSo that I can target users.'), 'story');
});

test('detects an Epic', () => {
  assert.equal(detectType('# Epic: Something big\n\n## 1. Summary\n...'), 'epic');
});

test('flags a Story missing acceptance criteria as not testable', () => {
  const text = `# Story: Create a segment

## 1. User Story
As a CRM Manager,
I want to create a segment,
So that I can target users.

## 2. Business Context
Needed for targeting.
`;
  const result = reviewRequirement({ text });
  assert.equal(result.type, 'story');
  assert.equal(result.invest.testable.ok, false);
  assert.ok(result.dor.missing.includes('acceptance criteria'));
});

test('a complete story passes every required section', () => {
  const text = `# Story: Create a segment

## 1. User Story
As a CRM Manager,
I want to create a segment,
So that I can target users.

## 2. Business Context
Needed for targeting.

## 3. Preconditions
- Manager is logged in.

## 4. Main Flow
1. Open segment builder.

## 5. Acceptance Criteria
Given the manager opens the builder,
When they save a valid segment,
Then it appears in the segment list.
`;
  const result = reviewRequirement({ text });
  assert.deepEqual(result.dor.missing, []);
  assert.equal(result.invest.testable.ok, true);
  assert.equal(result.invest.valuable.ok, true);
});

test('unknown type asks for an explicit type', () => {
  const result = reviewRequirement({ text: 'just some random notes' });
  assert.equal(result.type, 'unknown');
  assert.equal(result.dor, null);
});
