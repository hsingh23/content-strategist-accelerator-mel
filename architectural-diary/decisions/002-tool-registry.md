# 002 — Tool registry as data

**Status:** accepted (from the bootstrap commit `22ecac1`; stress-tested by `c6c801e`)

## Context

The course has ~17 distinct "playbooks" (mindset reframes, asset plans, offer
builders, outreach scripts, sales pages, contract clauses, SOPs, a Profit First
calculator). They share almost everything: category, icon, a system
instruction grounded in the curriculum, a prompt that personalizes to the
student's business context, and a generation UI.

## Decision

Tools are declarative data, not code. `constants.ts` exports:

- `COURSE_KNOWLEDGE_BASE` — the distilled "30 Day Content Strategist"
  curriculum (modules, methodology, tone) prepended to most tools' system
  instructions, so every tool "knows" the same methodology.
- `TOOLS: ToolDef[]` — one object per tool:
  `id, name, description, category (ToolCategory enum), icon (lucide-react
  name string), promptTemplate: (ctx: BusinessContext) => string,
  systemInstruction, isVoice?`.

`Dashboard.tsx` groups `TOOLS` by category at render time, resolves icons
dynamically from the `lucide-react` namespace (fallback `Box`), and treats
`isVoice: true` as "route the generate button to the live simulator instead of
text generation". Adding a tool is appending one object; no UI changes.

## Consequences

**Good:** the Dashboard is a generic renderer; the product surface is a single
editable array; prompt engineering is centralized and diffable.

**Bad:** the double-application incident. The Client Conflict Resolver tool was
added to `TOOLS` inside the bootstrap push, but the follow-up commit `af9f4e3`
(originally messaged "feat(constants): Add Client Conflict Resolver tool")
contained only whitespace — the developer apparently believed the tool had not
yet been committed. When "adding a feature" is this cheap, it is easy to lose
track of what is already in the array. The 2026-09-08 message rewrite corrected
the historical record to `style(constants): add blank line before
conflict-resolver entry`.

**Note:** `promptTemplate` being a *function* (not a format string) means
tools can compute arbitrary prompts from the context — used e.g. by
`pricing-simulator`, whose template is the constant "(System auto-configured
for Voice Mode)" because the Live session is driven entirely by its
`systemInstruction`.
