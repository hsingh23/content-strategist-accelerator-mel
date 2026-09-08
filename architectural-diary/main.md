# Architectural Diary — Content Strategist Accelerator

Narrative history of how this repository came to be, plus the key decision
records. Written 2026-09-08 during a documentation pass; reconstructed from the
git history and the code itself.

## Timeline

### Origins (2026-01-25)

The project began as an AI Studio app ("Run and deploy your AI Studio app" was
the README's only content for the first 14 seconds of the repo's life). The
GitHub repository was initialized from the web UI with a boilerplate README
(`9512ac5`, originally `d70174d`), and immediately after, the complete
application was pushed as a single bootstrap commit (`22ecac1`, originally
`e423102`) — about 2,005 lines across 20 files. This "big bang" import is why
the repo shows only three commits: nothing was developed incrementally in git.

### The whitespace non-change (2026-02-02)

A week later, commit `af9f4e3` landed with the message "feat(constants): Add
Client Conflict Resolver tool" — but the diff contained only two whitespace
lines before the (already existing) `conflict-resolver` entry in `TOOLS`. The
tool itself had shipped inside the bootstrap commit. The likely story: the
developer added the tool locally, amended or squashed it into the first push,
and a stray editor save later produced a diff that was committed with the
message originally intended for the real change. See
[decisions/002-tool-registry.md](decisions/002-tool-registry.md) for how the
registry design made "add a tool" a one-object change — and how easy it was to
double-apply.

### Documentation pass (2026-09-08)

No commits for seven months, then this pass:

1. **Commit-message rewrite.** All three existing messages were improved via a
   messages-only `git filter-branch --msg-filter` rewrite (trees byte-identical,
   verified against a pre-rewrite backup branch). The `af9f4e3` message was the
   important correction — it claimed a functional change that never happened in
   that commit. Post-rewrite hashes: `9512ac5`, `22ecac1`, `c6c801e`.
2. **Documentation.** README rewritten (the old one was AI Studio boilerplate),
   CHANGELOG, AGENTS.md, this diary, and `prompt.md` (a one-shot recreation
   spec) added.

## Decisions

Numbered records, in roughly the order the decisions became visible in the
codebase:

- [001 — Client-side-only architecture](decisions/001-client-side-only.md)
- [002 — Tool registry as data](decisions/002-tool-registry.md)
- [003 — AI-extracted business context](decisions/003-ai-extracted-context.md)
- [004 — Voice roleplay over the Gemini Live API](decisions/004-voice-roleplay-live-api.md)

## Reading the code as history

Because everything arrived in one commit, chronology inside the codebase must
be inferred from structure rather than diffs. Useful markers: the seed
`DEFAULT_DESCRIPTION` in `pages/ContextSetup.tsx` describes a completely
unrelated product (a devotional-singing practice tool) — evidence the app was
prototyped against a different business idea before being pointed at the
content-strategist curriculum. The `metadata.json` (AI Studio manifest
requesting microphone permission) and the `index.html` import map are fossils
of the AI Studio export path.
