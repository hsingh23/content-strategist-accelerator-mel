# 003 — AI-extracted business context (no forms)

**Status:** accepted (from the bootstrap commit `22ecac1`)

## Context

Every tool's prompt needs the same six facts about the student's business
(name, niche, audience, core offer, price target, current struggle). The
classic solution is a six-field form. Course students are non-technical and
the founder wanted zero friction.

## Decision

`pages/ContextSetup.tsx` shows a single large textarea ("dump your brain")
prefilled with an example. On submit, `generateText('gemini-3-flash-preview',
extractionPrompt, 'You are a data extraction bot. Output valid JSON only.')`
extracts the six fields; the response is stripped of ```json fences,
`JSON.parse`d, defaults applied for missing fields, and saved as the single
`BusinessContext` in IndexedDB. The whole app then gates on context existence
(`/` redirects to `/context` until one exists).

## Consequences

**Good:** one narrative text box instead of a form; AI even suggests a
creative business name; the context is editable later from `ContextView`
(though saving performs a full `window.location.reload()` rather than
propagating reactively).

**Bad / risks:**

- Brittle parsing: a malformed LLM response lands in a generic "Could not
  analyze the text" error with no field-level feedback. The fence-stripping
  regex handles the common failure but not prose-wrapped JSON.
- Hallucinated fields are silently defaulted or trusted — there is no user
  review step between extraction and save (the edit affordance in
  `ContextView` is the mitigation).
- The prefilled `DEFAULT_DESCRIPTION` describes an unrelated product (a
  bhajan/devotional-singing practice tool) — leftover prototyping seed text
  that ships in the bundle.

**Fossil:** the seed description is the clearest evidence that the app was
first prototyped against a different business idea, then repointed at the
content-strategist curriculum.
