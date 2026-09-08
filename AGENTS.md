# AGENTS.md — Engineering guide for the Content Strategist Accelerator

A React + Vite single-page app that wraps the "30 Day Content Strategist" course as 17 Gemini-powered tools. Client-side only: no backend, no database server, no auth. Built for the client "Mel"; branded "Strategist AI" in the UI.

## Commands

```bash
npm install        # install dependencies
npm run dev        # Vite dev server on port 3000 (host 0.0.0.0)
npm run build      # type-check-free production build to dist/
npm run preview    # preview the production build
```

`GEMINI_API_KEY` must be set in `.env.local` (gitignored) before `dev`/`build`. Without it, pages load but every AI call fails with "API Key is missing in process.env".

There are no tests, no linter config, and no CI in this repo. The only automated verification is `npm run build` succeeding.

## Architecture map

```
index.html            # HTML shell: Tailwind CDN script + esm.sh import map
index.tsx             # ReactDOM.createRoot -> <App/>
App.tsx               # HashRouter; loads context from IndexedDB on mount;
                      #   /        -> Dashboard if context exists, else redirect to /context
                      #   /context -> ContextSetup (no context) or ContextView (context)
                      #   *        -> redirect to /
constants.ts          # COURSE_KNOWLEDGE_BASE (curriculum as system prompt) + TOOLS registry
types.ts              # BusinessContext, ToolCategory enum, ToolDef, GeneratedResult
services/geminiService.ts   # generateText / streamText / generateSpeech (@google/genai)
services/storageService.ts  # IndexedDB wrapper: CS_Accelerator_DB v1, stores 'context' & 'history'
pages/ContextSetup.tsx      # brain-dump textarea -> Gemini JSON extraction -> saveContext
pages/ContextView.tsx       # view/edit context; browse/delete generation history
pages/Dashboard.tsx         # tool list grouped by ToolCategory; stream, refine, TTS, copy, export
components/LivePricingSimulator.tsx  # Gemini Live API voice roleplay modal
components/Layout.tsx       # sidebar (desktop) / header+overlay menu (mobile), reset button
components/MarkdownRenderer.tsx      # react-markdown + remark-gfm, dark prose theme
components/ui/Button.tsx   # shared button with primary/secondary/outline/ghost variants
```

**Data flow:** `App` owns the single `BusinessContext` in React state, hydrated from IndexedDB. `Dashboard` renders `TOOLS` from `constants.ts` grouped by category. On generate, the tool's `promptTemplate(context)` string plus `systemInstruction` go to `streamText` (model `gemini-3-flash-preview`, temperature 0.7); chunks stream into the result pane; the final text is saved as a `GeneratedResult` in the `history` store. Refinement re-sends the previous result plus the user's instruction for a full rewrite.

**Tool registry:** a tool is a `ToolDef { id, name, description, category, icon (lucide name), promptTemplate(ctx), systemInstruction, isVoice? }`. Adding a tool means appending one object to `TOOLS` — the Dashboard picks it up automatically (icon is resolved dynamically from `lucide-react`, falling back to `Box`). `isVoice: true` routes the generate button to `LivePricingSimulator` instead of text generation.

**Voice paths (three distinct audio features — do not conflate):**
1. TTS playback of a generated result — `generateSpeech` (`gemini-2.5-flash-preview-tts`, voice `Kore`), base64 PCM decoded via Web Audio.
2. Live voice roleplay — `LivePricingSimulator` connects to the Gemini Live API (`gemini-2.5-flash-native-audio-preview-12-2025`, voice `Puck`): mic captured at 16 kHz, converted to base64 PCM16 via `ScriptProcessorNode`, model audio played back at 24 kHz with interrupt handling.
3. No speech-to-text anywhere; the voice simulator is bidirectional audio only.

## Conventions

- Conventional Commits (`feat:`, `fix:`, `style:`, `docs:` ...), subject imperative, <=72 chars, body explains why/what.
- Styling is Tailwind utility classes inline; dark slate theme with indigo accents; components stay small and single-purpose.
- All Gemini prompt content lives in `constants.ts` (system instructions embed `COURSE_KNOWLEDGE_BASE`), never inline in components.
- IDs are `Date.now().toString()`; timestamps are epoch millis.
- IndexedDB: exactly one business context (store is cleared before add) and append-only history keyed by generated id.

## Gotchas

- **The API key ships to the browser.** `vite.config.ts` `define` injects `GEMINI_API_KEY` as `process.env.API_KEY` into the client bundle. Fine for a personal/course tool; unacceptable for public deployment — proxy through a server first.
- **Two dependency systems coexist.** `index.html` has an esm.sh import map AND `package.json` declares the same packages. Vite resolves the bundled `node_modules`; the import map matters only for the AI Studio runtime. Keep both in sync or imports diverge.
- **Tailwind is the CDN play script**, not a build dependency — there is no Tailwind config, purge, or `@apply` support. The CDN warns in console and is not recommended for production.
- **`npm run build` does not run `tsc`.** Type errors won't fail the build; check types manually if editing `types.ts` or tool signatures.
- **Preview model names are pinned**: `gemini-3-flash-preview` (text), `gemini-2.5-flash-preview-tts`, `gemini-2.5-flash-native-audio-preview-12-2025` (Live). These can break when Google retires previews.
- **TTS input is capped at 4000 chars** (`result.substring(0, 4000)`) — long results are silently truncated in audio only.
- **`ScriptProcessorNode` is deprecated** but still used for mic capture in the voice simulator.
- **`ContextView` "save edit" does `window.location.reload()`** to refresh app state — crude but intentional; a context edit doesn't propagate reactively.
- **Default seed text:** `ContextSetup`'s textarea is pre-filled with a long description of an unrelated product (a bhajan/devotional-singing practice tool) — leftover prototyping default, not project content. Clear it before demoing.
- **HashRouter** (paths like `/#/context`) — chosen so the SPA works from any static host without rewrite rules.
- **`prose` classes need the Tailwind typography plugin**; it works here only because the CDN build includes it. A real Tailwind install would need `@tailwindcss/typography`.

## Verifying changes

1. `npm run build` exits 0.
2. `npm run dev`, open http://localhost:3000:
   - no context: you land on `/context`; submit the brain-dump (needs a valid API key) and get routed to the Dashboard;
   - pick a non-voice tool (e.g. High-Ticket Offer Builder), generate, refine, copy, export;
   - open the Pricing Defender (voice) tool and confirm the modal reaches "Session Active";
   - `/context` shows the context card and history; Reset Data clears everything.
3. If you touched `constants.ts`, confirm the new/changed tool appears under the right category with the right icon.

## Pointers

- `CHANGELOG.md` — what each commit did
- `architectural-diary/` — decision records and narrative history
- `prompt.md` — full recreation spec (UI/UX details, data model, acceptance criteria)
- Original AI Studio project: https://ai.studio/apps/drive/1ieNS96if1_FmTIik5zGLYVGDcaZ-oVqg
