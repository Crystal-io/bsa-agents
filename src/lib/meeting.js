// Meeting → Requirements — a first, mechanical pass over raw meeting notes.
// It sorts lines into Decisions / Open Questions / Risks / Action Items by
// keyword, in Russian and English. It is deliberately not "smart": it never
// invents a decision that was not written down, so what it misses is a
// human (or the host model's) job on a second pass, not a hallucination risk.

// Note: JS's \b only knows ASCII word characters, so it never matches a
// boundary next to a Cyrillic letter (а-я is not \w). Russian patterns below
// use plain substring matches instead of \b; English ones keep \b since it
// works there.
const PATTERNS = {
  decision: [
    /реш(или|ение|ено)/i,
    /договорились/i,
    /\bwe (decided|agreed)\b/i,
    /\bdecision:/i,
    /\bagreed to\b/i,
  ],
  question: [
    /\?\s*$/,
    /открытый вопрос/i,
    /нужно уточнить/i,
    /\bopen question\b/i,
    /\bneeds? clarification\b/i,
    /\bto be confirmed\b/i,
    /\btbc\b/i,
  ],
  risk: [
    /риск/i,
    /опасен|может сорвать|не успе(ем|ет)/i,
    /\brisk\b/i,
    /\bblocker\b/i,
    /\bconcern(ed)?\b/i,
  ],
  action: [
    /action[:\s]/i,
    /\btodo\b/i,
    /нужно сделать/i,
    /сделает/i,
    /\bbefore\s+\d/i,
    /\bwill\s+(send|check|prepare|write|create)\b/i,
    /до\s+(понедельника|вторника|среды|четверга|пятницы|\d)/i,
  ],
};

function classify(line) {
  const buckets = [];
  for (const [bucket, patterns] of Object.entries(PATTERNS)) {
    if (patterns.some(p => p.test(line))) buckets.push(bucket);
  }
  return buckets;
}

export function meetingToRequirements({ notes }) {
  const lines = notes
    .split(/\r?\n/)
    .map(l => l.replace(/^[\s*\-•]+/, '').trim())
    .filter(Boolean);

  const result = { decisions: [], openQuestions: [], risks: [], actionItems: [], unclassified: [] };
  for (const line of lines) {
    const buckets = classify(line);
    if (buckets.length === 0) {
      result.unclassified.push(line);
      continue;
    }
    if (buckets.includes('decision')) result.decisions.push(line);
    if (buckets.includes('question')) result.openQuestions.push(line);
    if (buckets.includes('risk')) result.risks.push(line);
    if (buckets.includes('action')) result.actionItems.push(line);
  }
  return result;
}
