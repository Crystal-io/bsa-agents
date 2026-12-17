# BSA Agents MCP

Local MCP server with three tools for business/system analysts. No network calls, no
server, nothing leaves this computer — every tool is plain text parsing and templating
that runs inside the MCP host (Claude Desktop, Claude Code, Cursor).

## Tools

| Tool | What it does |
|---|---|
| `review_requirement` | Checks an Epic/Story/Task/Sub-task draft against Definition of Ready and INVEST: required sections present, Given/When/Then acceptance criteria found, size, alternative flows. |
| `decompose_backlog` | Turns one idea into an Epic skeleton plus Story/Task skeletons, in this project's naming convention and section structure. |
| `meeting_to_requirements` | Sorts raw meeting notes (Russian or English) into Decisions, Open Questions, Risks and Action Items by keyword. Never invents a decision that wasn't written down. |

Each tool is deliberately **deterministic** — regex and template based, not an LLM call —
so what it reports is always checkable against the actual text, and the host model (Claude)
does the judgment calls on top of facts it can trust.

## Install (local, one computer)

Add to Claude Desktop's `claude_desktop_config.json` (or Claude Code's / Cursor's MCP config):

```json
{
  "mcpServers": {
    "bsa-agents": {
      "command": "node",
      "args": ["D:/Claude/Projects/BSA-AGENTS-MCP/src/server.js"]
    }
  }
}
```

Restart the app. The three tools appear under `bsa-agents`.

## Develop

```powershell
npm install
npm test        # unit tests for the pure logic in src/lib/
npm start       # runs the server directly over stdio (for manual smoke-testing)
```

## Status

v0.1 — first three agents, built and tested 2026-12-17. Not yet published anywhere;
local use only. See the parent conversation / kachiki.dev `PLAN.md` §12.4 for the
roadmap (a public npm package, more agents, a site case study once these have been
used on real work).
