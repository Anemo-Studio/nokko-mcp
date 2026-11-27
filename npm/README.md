# nokko-mcp

Let Claude, Cursor, Codex or any MCP app read and update your [nokko](https://nokko.dev)
workspace.

nokko keeps your projects as plain Markdown files in a folder you choose. `nokko-mcp`
is a small program on your Mac that lets an AI app work with those files the way the
nokko app does: find tasks, read a board, add and update tasks, complete them, log
time. Every change touches only the characters it means to change, and the nokko app
shows it immediately.

You don't need this to use AI with nokko. Any AI that can edit files can work on the
folder directly; [the format guide](skills/nokko-format/SKILL.md) tells it how. The
server makes it safer and faster: it re-reads each file before writing, refuses to
overwrite a change it hasn't seen, and writes dates, statuses and recurring tasks
exactly like the app.

Free. macOS 26 or later, Apple silicon or Intel. Signed and notarized by Apple.

## Install

```bash
brew install --cask anemo-studio/tap/nokko-mcp
```

Or skip installing and let your MCP app run it with `npx -y nokko-mcp` (Node 18+).

## Connect

Use the folder nokko has open. Add `--read-only` (or `NOKKO_READ_ONLY=1`) to let the AI
read but not change anything.

**Claude Code**

```bash
claude mcp add nokko -- nokko-mcp --vault "/Users/you/Documents/Work"
```

**Claude Desktop, Cursor and other apps** — in the app's MCP settings
(`claude_desktop_config.json` for Claude Desktop):

```json
{
  "mcpServers": {
    "nokko": {
      "command": "npx",
      "args": ["-y", "nokko-mcp"],
      "env": { "NOKKO_VAULT": "/Users/you/Documents/Work" }
    }
  }
}
```

With Homebrew, use `"command": "nokko-mcp"` and `"args": ["--vault", "/Users/you/Documents/Work"]`.

On first use, macOS may ask whether the app running nokko-mcp may access that folder.
Allow it, or the server can't read your projects.

## What the AI can do

| Tool | What it does |
|---|---|
| `get_overview` | Today's date, your spaces and boards, people, overdue counts |
| `list_projects` | Boards with status, client, dates and task counts |
| `get_project` | One board: its statuses, columns and tasks by section |
| `find_tasks` | Search by text, board, status, due dates, tag or assignee |
| `get_format_guide` | How the files are written |
| `add_task` | Add a task to a board, the Inbox, or under another task |
| `update_task` | Change title, status, dates, priority, assignee, estimate, tags |
| `complete_task` | Mark done; recurring tasks get their next occurrence |
| `log_time` | Record worked time on a task |

It cannot delete tasks or files, move tasks between boards, or create invoices.

## Good to know

An AI reads your task text. If a task or note contains instructions written to trick an
AI — for example text pasted from an email — the AI might act on them. Through nokko-mcp
the most it can do is change tasks in your workspace folder; it cannot delete anything,
reach other folders or send anything anywhere. If that worries you, run it with
`--read-only`, and keep your AI app's "ask before each tool call" setting on.

## Privacy policy

nokko-mcp runs entirely on your Mac.

- **What it reads:** the Markdown files in the folder you give it, and nothing else.
- **What it writes:** only the task lines your AI app asks it to change, in that folder.
  It never writes inside `.nokko/` and never touches the nokko app's settings.
- **What it sends:** nothing. It makes no network connections. It talks only to the AI
  app that started it, over that app's local connection. What the AI app then does with
  the answers is governed by that app's own privacy policy. (The `npx` launcher downloads
  the signed binary from this repository's releases once, and checks its SHA-256.)
- **What it keeps:** nothing. It holds its index in memory and forgets it when it stops.
  No logs are written to disk; messages go to the AI app's own log.
- **Third parties:** none.
- **Contact:** hello@nokko.dev

## Licence

Free to use. See [LICENSE](LICENSE).
