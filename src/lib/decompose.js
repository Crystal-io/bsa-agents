// Backlog Decomposition — turns one idea into an Epic skeleton plus Story/Task
// skeletons, in the house shape from this project's templates. It does not
// invent the content of each Story (that still needs a human or the host
// model); it guarantees the shape and the naming convention are right.

export function slugTitle(s) {
  return s.trim().replace(/\s+/g, ' ');
}

// Naming conventions distilled from Backlog_Management_Standard.md, §17.
export function epicName(summary) {
  return `Epic: ${slugTitle(summary)}`;
}
export function storyName(role, action) {
  return `Story: ${slugTitle(role)} can ${slugTitle(action)}`;
}
export function taskName(action) {
  return `Task: ${slugTitle(action)}`;
}

export function epicSkeleton(summary) {
  return `# ${epicName(summary)}

## 1. Summary
${summary}

## 2. Business Goal / Problem
<Why does this matter now? What problem does it solve?>

## 3. Product Outcome
<What changes in the product once this ships?>

## 4. Business Value
- Expected value:
- Impacted metric:
- Expected business/user benefit:

## 5. Success Metrics / KPI
| Metric | Current value | Target value |
|---|---|---|
| | | |

## 6. Scope
### In Scope
-
### Out of Scope
-

## 7. Risks / Dependencies
-

## 8. Open Questions
-
`;
}

export function storySkeleton(role, action, value) {
  return `# ${storyName(role, action)}

## 1. User Story
As a ${role},
I want ${action},
So that ${value || '<business/user value>'}.

## 2. Business Context
<Why is this Story needed? How does it support the Epic goal?>

## 3. Preconditions
-

## 4. Main Flow
1.

## 5. Alternative Flows
-

## 6. Acceptance Criteria
Given <precondition>,
When <action>,
Then <expected result>.
`;
}

export function taskSkeleton(action, parentStory) {
  return `# ${taskName(action)}

## 1. Context
Supports: ${parentStory || '<parent Story>'}

## 2. Objective
${action}

## 3. Scope
### In Scope
-
### Out of Scope
-

## 4. Verification
<How does the reviewer confirm this Task is complete?>
`;
}

// roles: array of { role, action, value } — one per Story to draft.
export function decomposeBacklog({ summary, stories = [] }) {
  const epic = epicSkeleton(summary);
  const storyDocs = stories.map(s => ({
    name: storyName(s.role, s.action),
    doc: storySkeleton(s.role, s.action, s.value),
    tasks: (s.tasks || []).map(t => ({ name: taskName(t), doc: taskSkeleton(t, storyName(s.role, s.action)) })),
  }));
  return { epic: { name: epicName(summary), doc: epic }, stories: storyDocs };
}
