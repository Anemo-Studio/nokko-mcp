---
name: nokko-format
description: How nokko's Markdown workspace files are written — boards, task lines, dates, statuses, assignees and time entries. Use before reading or editing a nokko workspace folder, with or without the nokko MCP server.
---

<!-- Generated from Packages/NokkoMCP/Sources/NokkoTools/FormatGuide.swift. Edit there. -->

# The nokko vault format

A nokko workspace is a folder of plain Markdown files. The files are the only
source of truth; nokko keeps no database. Edit them with any tool and the app
picks the change up while it is open.

## Layout
- Top-level folders are spaces (`Projects/` is the default one). A board is a
  Markdown file with `type: project` in its frontmatter: `<Space>/<Folder>/<Board>.md`.
- `Inbox.md` at the root collects tasks that have no board yet.
- `People/<Name>.md` (`type: person`) and `Clients/<Name>.md` are records.
- `.nokko/` belongs to the app. Never edit or create anything inside it.

## Board frontmatter
```
---
type: project
status: active        # active | planned | paused | done | archived
client: Acme Ltd
start: 2026-08-01
due: 2026-09-15
tags: [web, nextjs]
---
```
Unknown keys are kept as they are. Dates are always YYYY-MM-DD.

## Task lines (Obsidian Tasks compatible)
`- [ ] Build homepage hero [Assignee:: Jonas] [est:: 2h] #frontend ⏫ 🛫 2026-08-03 📅 2026-08-08`

Checkbox: `[ ]` to do, `[/]` in progress, `[>]` waiting, `[x]` done, `[-]` cancelled.

Tokens after the description, in this order when you write them:
🎯 milestone · 🆔 id · ⛔ depends on · priority (🔺 highest, ⏫ high, 🔼 medium,
🔽 low, ⏬ lowest) · 🔁 recurrence (`every week`, `every 2 months`) · ➕ created ·
🛫 start · ⏳ scheduled · 📅 due · ❌ cancelled · ✅ done.
A 🎯 written after the dates makes Obsidian drop the fields to its left.

Inline fields sit in the description: `[Assignee:: Name]` (a name from `People/`),
`[est:: 2h30m]` estimate, `[type:: Bug]`, and on boards with custom statuses
`[status:: Review]`, whose group must agree with the checkbox. Tags are `#word`.

Tasks go under a `## Tasks` heading unless the board uses other sections. A
subtask is a task line indented under its parent (match the file's indent).

## Time
Logged time is a plain list item under the task, at the end of its block:
`  - ⏱ 2026-07-30 09:15-10:30 (1h15m) @Jonas — wrote the proposal`
The label in brackets is for people; nokko recomputes it from the times.

## Editing rules
- Change only the characters you mean to change. Keep line endings, indentation,
  blank lines, prose and any token you do not recognise exactly where they are.
- Completing a task: `[x]` plus `✅ <today>`. For a recurring task, also add the
  next occurrence as a new open line directly above, with its date advanced.
- Never invent ids, dates or assignees the user did not ask for.
