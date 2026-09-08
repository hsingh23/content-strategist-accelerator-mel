# Changelog

All notable changes to this project are documented here, newest first.
This file was generated on 2026-09-08 as part of a documentation pass.

> **History-rewrite note (2026-09-08):** the three pre-existing commit messages were
> improved via a messages-only history rewrite (`git filter-branch --msg-filter`).
> File trees are byte-identical to before; only commit messages (and therefore
> hashes) changed. A pre-rewrite snapshot is kept locally on branch
> `backup/pre-docs-20260908`.

## 2026-09-08

### `c6c801e` — style(constants): add blank line before conflict-resolver entry *(2026-02-02)*

Whitespace-only edit (an empty line and a line of trailing spaces) inserted
before the existing Client Conflict Resolver definition in the `TOOLS` array.

- No functional change; the `conflict-resolver` tool itself was already present in the parent commit.
- The original message claimed this commit introduced the tool; the rewrite corrects that record. (Originally `af9f4e3`.)

### `22ecac1` — feat: add Content Strategist Accelerator app with Gemini AI toolkit *(2026-01-25)*

Bootstraps the complete React 19 + Vite single-page application in one commit (~2,005 lines across 20 files).

- Full tool dashboard: 17 AI tools grouped by the six course categories (Foundation, Weeks 1–4, Bonus), each backed by a system instruction from the embedded curriculum knowledge base and a context-aware prompt template.
- Business-context flow: free-form "brain dump" input is parsed by Gemini into a structured `BusinessContext` (name, niche, audience, offer, price, struggle), persisted in IndexedDB, and editable later.
- Gemini capabilities: streamed text generation, follow-up refinement of any result, TTS playback of results, and a live voice roleplay simulator (microphone in, PCM audio out) for price-objection practice.
- Supporting infrastructure: `package.json`, `tsconfig.json`, Vite config (port 3000, `GEMINI_API_KEY` exposed to the client bundle), `metadata.json`, and a run-locally README. (Originally `e423102`.)

### `9512ac5` — docs: add AI Studio boilerplate README *(2026-01-25)*

Initial repository commit, made via the GitHub web flow.

- Adds only the default "Built with AI Studio" banner README; no code. The real project lands in the next commit, 14 seconds later. (Originally `d70174d`.)
