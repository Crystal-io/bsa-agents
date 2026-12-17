#!/usr/bin/env node
// BSA Agents MCP — a small, local, offline toolset for business/system analysts.
// No network calls, no data leaves this machine: everything here is plain
// text parsing and templating, run inside the MCP host (e.g. Claude Desktop).

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

import { reviewRequirement } from './lib/review.js';
import { decomposeBacklog } from './lib/decompose.js';
import { meetingToRequirements } from './lib/meeting.js';

const server = new McpServer({
  name: 'bsa-agents',
  version: '0.1.0',
});

server.registerTool(
  'review_requirement',
  {
    title: 'Requirements Reviewer',
    description:
      'Checks a Jira-style Epic/Story/Task draft against Definition of Ready and INVEST. ' +
      'Deterministic: looks for required sections and a Given/When/Then acceptance-criteria shape, ' +
      'does not judge the business content itself.',
    inputSchema: {
      text: z.string().describe('The full draft text of the Epic, Story, Task or Sub-task (Markdown).'),
      type: z
        .enum(['auto', 'epic', 'story', 'task', 'subtask'])
        .default('auto')
        .describe('The issue type, or "auto" to detect it from the text.'),
    },
  },
  async ({ text, type }) => {
    const result = reviewRequirement({ text, type });
    return {
      content: [{ type: 'text', text: result.summary }],
      structuredContent: result,
    };
  },
);

server.registerTool(
  'decompose_backlog',
  {
    title: 'Backlog Decomposition',
    description:
      'Turns one idea or business goal into an Epic skeleton, plus Story and Task skeletons, ' +
      'in this house\'s naming convention and section structure. Fill in the blanks yourself — ' +
      'this tool guarantees the shape, not the content.',
    inputSchema: {
      summary: z.string().describe('One or two sentences: the business goal or idea for the Epic.'),
      stories: z
        .array(
          z.object({
            role: z.string().describe('The user role, e.g. "CRM Manager".'),
            action: z.string().describe('What the role wants to do, e.g. "create a customer segment".'),
            value: z.string().optional().describe('The business/user value, for the "so that" clause.'),
            tasks: z.array(z.string()).optional().describe('Short task descriptions under this Story.'),
          }),
        )
        .default([])
        .describe('One entry per Story to draft under the Epic.'),
    },
  },
  async ({ summary, stories }) => {
    const result = decomposeBacklog({ summary, stories });
    const text = [
      `## ${result.epic.name}\n\n${result.epic.doc}`,
      ...result.stories.map(
        s => `## ${s.name}\n\n${s.doc}\n${s.tasks.map(t => `### ${t.name}\n\n${t.doc}`).join('\n')}`,
      ),
    ].join('\n---\n');
    return {
      content: [{ type: 'text', text }],
      structuredContent: result,
    };
  },
);

server.registerTool(
  'meeting_to_requirements',
  {
    title: 'Meeting → Requirements',
    description:
      'Sorts raw meeting notes (Russian or English) into Decisions, Open Questions, Risks and Action Items ' +
      'by keyword. Never invents a decision that was not written down — anything it cannot classify is ' +
      'returned as-is for a human or a second pass to sort.',
    inputSchema: {
      notes: z.string().describe('Raw meeting notes, one point per line.'),
    },
  },
  async ({ notes }) => {
    const result = meetingToRequirements({ notes });
    const section = (title, items) => (items.length ? `## ${title}\n${items.map(i => `- ${i}`).join('\n')}\n` : '');
    const text =
      [
        section('Decisions', result.decisions),
        section('Open Questions', result.openQuestions),
        section('Risks', result.risks),
        section('Action Items', result.actionItems),
        section('Unclassified (check by hand)', result.unclassified),
      ]
        .filter(Boolean)
        .join('\n') || 'No lines found in the notes.';
    return {
      content: [{ type: 'text', text }],
      structuredContent: result,
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
