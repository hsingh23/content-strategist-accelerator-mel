# Content Strategist Accelerator

An AI-powered companion app for the **"30 Day Content Strategist"** course, built for the client "Mel". It turns the course curriculum into an interactive toolkit: a student describes their business once, and the app's 17 AI tools generate context-aware assets, offers, outreach scripts, sales pages, contract clauses, and even live voice roleplay for price-objection practice.

The app is branded **"Strategist AI"** in its sidebar. It has no backend: all persistence is in the browser (IndexedDB) and all AI calls go directly from the browser to the Gemini API.

## Why

The course teaches a mindset and a set of playbooks (value-based pricing, "Earn The Deal" selling, Profit First, etc.), but students still had to write everything from scratch. This app embeds the curriculum as a system prompt ("course knowledge base") and exposes each lesson as a concrete tool that produces a usable artifact — asset plans, offer packages, outreach scripts, sales pages, SOPs — personalized to the student's business context. Students iterate on results with a follow-up refinement prompt, listen to them via text-to-speech, and practice defending their price against an AI "skeptical client".

## Features

- **Brain-dump onboarding** — describe your product, audience, price idea, and struggles in plain text; Gemini extracts a structured business context (no forms).
- **17 course-tied AI tools** grouped into Foundation & Mindset, Week 1 (Value & Assets), Week 2 (Mega-Value Marketing), Week 3 (Sales & Pricing), Week 4 (Contracts & Systems), and Bonus — from a Mindset Reframer and High-Ticket Offer Builder to Contract Safeguards and a Profit First Calculator.
- **Streaming generation** — results stream in as they are generated, rendered as GFM markdown.
- **Refinement loop** — send follow-up instructions ("make it shorter", "add pricing details") and get a rewritten version.
- **History** — every result is saved per tool in IndexedDB; recent versions are one click away, all history is browsable/deletable in the context view.
- **Listen & export** — text-to-speech playback of any result, plus copy and one-click download as `.md`.
- **Live voice pricing simulator** — a mic-in/voice-out Gemini Live session where a skeptical client named "Alex" challenges your price.
- **Editable business context** — update your context anytime; reset wipes all local data.

## Stack

- **React 19** + **TypeScript ~5.8**, built with **Vite 6**
- **react-router-dom 7** (HashRouter), **lucide-react** icons, **react-markdown** + **remark-gfm**
- **@google/genai 1.38** — Gemini text, streaming, TTS, and Live API
- **IndexedDB** for persistence (no server)
- Tailwind CSS via CDN `<script>` and an esm.sh import map (AI Studio project layout; see AGENTS.md gotchas)

## Quickstart

**Prerequisite:** Node.js

1. Install dependencies:
   `npm install`
2. Set `GEMINI_API_KEY` in `.env.local` to your Gemini API key
3. Run the app:
   `npm run dev`

The dev server runs on port 3000. Original AI Studio project: https://ai.studio/apps/drive/1ieNS96if1_FmTIik5zGLYVGDcaZ-oVqg

Other commands: `npm run build` (production bundle to `dist/`), `npm run preview`.

## Structure

```
App.tsx                      # HashRouter, context state, route guards
index.html / index.tsx       # HTML shell (Tailwind CDN + import map), React root
constants.ts                 # COURSE_KNOWLEDGE_BASE + TOOLS registry (17 tools)
types.ts                     # BusinessContext, ToolCategory, ToolDef, GeneratedResult
pages/
  ContextSetup.tsx           # brain-dump form -> AI JSON extraction -> IndexedDB
  ContextView.tsx            # view/edit context + full generation history
  Dashboard.tsx              # tool browser, generation, refinement, TTS, export
components/
  Layout.tsx                 # sidebar/mobile nav shell ("Strategist AI")
  LivePricingSimulator.tsx   # Gemini Live voice roleplay modal
  MarkdownRenderer.tsx       # GFM renderer with dark theme
  ui/Button.tsx              # shared button variants
services/
  geminiService.ts           # generateText, streamText, generateSpeech
  storageService.ts          # IndexedDB: context + history stores
```

## Environment

One variable is required: `GEMINI_API_KEY` (in `.env.local`, which is gitignored). It is injected into the client bundle at build time — see the security note in AGENTS.md.

## Further reading

- `CHANGELOG.md` — per-commit history
- `AGENTS.md` — engineering guide (commands, architecture, gotchas)
- `architectural-diary/` — how the project evolved and why
- `prompt.md` — one-shot prompt to recreate this app from scratch
