// Requirements Reviewer — pure, deterministic checks, no network calls.
// Checks a Story/Epic/Task draft against Definition of Ready and INVEST,
// the same way a refinement meeting would, so a human (or the host model)
// can act on a concrete list instead of a vague "looks fine".

const HEADING_RE = /^#{1,3}\s*\d*\.?\s*(.+)$/gm;

export function extractHeadings(text) {
  const out = [];
  let m;
  const re = new RegExp(HEADING_RE);
  while ((m = re.exec(text))) out.push(m[1].trim());
  return out;
}

export function detectType(text) {
  const head = text.slice(0, 400).toLowerCase();
  if (/^#\s*epic[:\s]/im.test(text) || head.includes('epic:')) return 'epic';
  if (/^#\s*sub-?task[:\s]/im.test(text)) return 'subtask';
  if (/^#\s*task[:\s]/im.test(text)) return 'task';
  if (/^#\s*story[:\s]/im.test(text) || /as an?\s+.+,?\s*\n?\s*i want/i.test(text)) return 'story';
  return 'unknown';
}

// Required sections, by keyword a heading must contain (case-insensitive, substring match).
// Mirrors the templates in src/content/templates on kachiki.dev / public/templates in this repo's sibling site.
const REQUIRED = {
  epic: ['summary', 'business goal', 'product outcome', 'business value', 'success metrics', 'scope'],
  story: ['user story', 'business context', 'preconditions', 'main flow', 'acceptance criteria'],
  task: ['context', 'objective', 'scope', 'verification'],
  subtask: ['parent issue', 'action', 'expected result', 'verification'],
};

function hasSection(headings, keyword) {
  return headings.some(h => h.toLowerCase().includes(keyword));
}

function wordCount(s) {
  return (s.match(/\S+/g) || []).length;
}

export function checkDefinitionOfReady(text, type) {
  const headings = extractHeadings(text);
  const required = REQUIRED[type] || [];
  const present = required.filter(k => hasSection(headings, k));
  const missing = required.filter(k => !hasSection(headings, k));
  return { headings, present, missing };
}

// INVEST-style heuristics for a Story. Each returns {ok, note}.
export function checkInvest(text) {
  const checks = {};

  const storyLine = /as an?\s+(.+?),?\s*\n?\s*i want\s+(.+?),?\s*\n?\s*so that\s+(.+)/is.exec(text);
  checks.valuable = {
    ok: !!storyLine,
    note: storyLine
      ? 'Found a role / action / value sentence ("As a … I want … so that …").'
      : 'No "As a <role>, I want <action>, so that <value>" sentence found — the business value may not be stated.',
  };

  const acCount = (text.match(/given\s/gi) || []).length;
  const hasGwt = /given\s.+\n.*when\s.+\n.*then\s/is.test(text) || acCount > 0;
  checks.testable = {
    ok: hasGwt,
    note: hasGwt
      ? `Found ${acCount || 'some'} Given/When/Then-style acceptance criteria.`
      : 'No Given/When/Then acceptance criteria found — "it should work" is not something QA can check against.',
  };

  const words = wordCount(text);
  checks.small = {
    ok: words < 1200,
    note: words < 1200
      ? `${words} words — a size a team can usually estimate.`
      : `${words} words — long for a single Story. Consider splitting into smaller vertical slices.`,
  };

  const hasAltFlow = /alternative flow/i.test(text);
  checks.negotiable = {
    ok: true,
    note: hasAltFlow
      ? 'Alternative flows are written down, which usually means edge cases were discussed, not assumed.'
      : 'No "Alternative Flows" section found — edge cases may still be implicit.',
  };

  return checks;
}

export function reviewRequirement({ text, type = 'auto' }) {
  const detected = type === 'auto' ? detectType(text) : type;
  if (detected === 'unknown') {
    return {
      type: detected,
      summary: 'Could not tell whether this is an Epic, Story, Task or Sub-task. Pass `type` explicitly, or start the document with "# Epic:", "# Story:", "# Task:" or "# Sub-task:".',
      dor: null,
      invest: null,
    };
  }

  const dor = checkDefinitionOfReady(text, detected);
  const invest = detected === 'story' ? checkInvest(text) : null;

  const lines = [];
  lines.push(`Detected type: ${detected}.`);
  if (dor.missing.length) {
    lines.push(`Missing from Definition of Ready: ${dor.missing.join(', ')}.`);
  } else {
    lines.push('All required Definition of Ready sections are present.');
  }
  if (invest) {
    for (const [k, v] of Object.entries(invest)) {
      lines.push(`${v.ok ? '✅' : '⚠️'} ${k}: ${v.note}`);
    }
  }

  return { type: detected, summary: lines.join('\n'), dor, invest };
}
