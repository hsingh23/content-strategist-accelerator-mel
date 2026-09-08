# 001 — Client-side-only architecture

**Status:** accepted (implicit, from the bootstrap commit `22ecac1`, 2026-01-25)

## Context

The app accompanies a paid course. It needed to be cheap to run, trivially
deployable, and usable without accounts — a tool students open and use, not a
platform.

## Decision

There is no backend at all:

- All persistence is browser IndexedDB (`services/storageService.ts`, database
  `CS_Accelerator_DB`, stores `context` and `history`).
- All Gemini calls happen in the browser via `@google/genai`; the API key is
  read from `process.env.API_KEY`, which `vite.config.ts` injects at build time
  from `.env.local` (`GEMINI_API_KEY`).
- Routing is `HashRouter`, so any static host serves the SPA without rewrite
  rules.

## Consequences

**Good:** zero server cost; the "deploy" is a static bundle; per-user data is
private by construction (it never leaves their browser except as AI prompts).

**Bad:** the API key is embedded in the client bundle — anyone using the app
uses the owner's key and can extract it from the built JS. Acceptable for a
single-client course tool, not for public deployment. A future server-side
proxy would require touching only `services/geminiService.ts` (all three AI
entry points live there) plus `components/LivePricingSimulator.tsx`, which
constructs its own `GoogleGenAI` client.

**Note:** IndexedDB also caps the blast radius of the "Reset Data" button —
it clears both stores and nothing else exists to lose.
