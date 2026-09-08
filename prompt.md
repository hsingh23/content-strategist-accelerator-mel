# prompt.md — One-shot recreation spec

Give this entire document to a coding agent to recreate the Content
Strategist Accelerator from scratch. It captures the goal, stack, build order,
every UI/UX decision, the data model, the exact APIs, and acceptance criteria.

---

## Goal

Build **"Content Strategist Accelerator"** (sidebar brand: **"Strategist AI"**), a client-side-only React SPA for the client "Mel" that turns the "30 Day Content Strategist" course into an interactive AI toolkit. A student brain-dumps their business once; 17 course-tied tools then generate personalized artifacts (asset plans, offers, outreach, sales pages, contracts, SOPs, finance splits), refine them iteratively, read them aloud, and one tool runs a live voice roleplay against a skeptical client. No backend, no auth; persistence is IndexedDB; AI is Gemini called from the browser.

## Stack

- React 19 + TypeScript (~5.8), Vite 6, `@vitejs/plugin-react`
- react-router-dom ^7 (HashRouter), lucide-react ^0.563, react-markdown ^10 + remark-gfm ^4
- @google/genai ^1.38 (text, streaming, TTS, Live API)
- IndexedDB (raw API, no wrapper library)
- Tailwind CSS via CDN `<script src="https://cdn.tailwindcss.com">` in index.html; Inter font from Google Fonts; esm.sh import map in index.html mirroring package.json (AI Studio layout)
- Env: single variable `GEMINI_API_KEY` in `.env.local`, injected by Vite `define` as `process.env.API_KEY` (and `process.env.GEMINI_API_KEY`); dev server port 3000, host 0.0.0.0; alias `@` -> repo root

## Data model (types.ts)

```ts
interface BusinessContext {
  id: string; name: string; niche: string; targetAudience: string;
  coreOfferIdea: string; pricePointTarget: string; currentStruggle: string;
}
enum ToolCategory {
  FOUNDATION = "Foundation & Mindset",
  WEEK1 = "Week 1: Value & Assets",
  WEEK2 = "Week 2: Mega-Value Marketing",
  WEEK3 = "Week 3: Sales & Pricing",
  WEEK4 = "Week 4: Contracts & Systems",
  BONUS = "Bonus & Resources",
}
interface ToolDef {
  id: string; name: string; description: string;
  category: ToolCategory; icon: string; // lucide-react component name
  promptTemplate: (context: BusinessContext) => string;
  systemInstruction: string; isVoice?: boolean;
}
interface GeneratedResult { id: string; toolId: string; timestamp: number; content: string; }
```

IDs are `Date.now().toString()`; timestamps are epoch millis.

## IndexedDB (services/storageService.ts)

Database `CS_Accelerator_DB` v1, two object stores, both `keyPath: 'id'`:
- `context` — exactly one row; `saveContext` clears the store before adding.
- `history` — append-only `GeneratedResult`s; `getHistory` sorts by timestamp desc.
Exports: `saveContext, getContext, saveResult, getHistory, deleteResult, clearData` (clearData wipes both stores). All promisified over `indexedDB.open` with `onupgradeneeded` creating stores.

## Gemini layer (services/geminiService.ts)

All calls construct `new GoogleGenAI({ apiKey: process.env.API_KEY })` lazily, throwing "API Key is missing in process.env" when absent; temperature 0.7 everywhere.

- `generateText(modelName, prompt, systemInstruction?) -> Promise<string>` — `client.models.generateContent`; returns `response.text` or "No response generated."; catches errors and returns "Error generating content. Please check your API key and try again."
- `streamText(modelName, prompt, systemInstruction, onChunk) -> Promise<string>` — `generateContentStream`; accumulates text and calls `onChunk(fullText)` per chunk; rethrows errors.
- `generateSpeech(text) -> Promise<string /* base64 */>` — model `gemini-2.5-flash-preview-tts`, `responseModalities: [Modality.AUDIO]`, prebuilt voice `Kore`; returns `candidates[0].content.parts[0].inlineData.data`.

**Model names (verbatim):** text/streaming/extraction use `gemini-3-flash-preview`; TTS uses `gemini-2.5-flash-preview-tts`; Live uses `gemini-2.5-flash-native-audio-preview-12-2025`.

## The tool registry (constants.ts)

`COURSE_KNOWLEDGE_BASE`: a system prompt embedding the full curriculum — Welcome/Ceebz's story; Foundation (Millionaire Mindset, Personal Power, Time Management); Week 1 (Value Creation, Content Assets: Video Business Card, Testimonials, FAQ/Case Study/Process videos, Social assets; LLC/Stripe/PayPal/website setup); Week 2 (Mega-Value Marketing: outreach, video messages, networking, JVs); Week 3 (Earn The Deal: sales system, good vs bad clients, value-based pricing, 2-phase Discovery->Proposal); Week 4 (Contracts & Systems: expectation mistakes, onboarding, pre/post-production, CRM); Resources (Profit First, Scaling Savage Systems, hiring). Key methodologies: build assets not videos; diagnose, don't sell; never lower price, increase value ($8k+ one-offs / $6k/mo retainers); Profit First allocation. Tone: empowering, strategic, direct, high-ticket, professional, result-oriented.

17 tools in `TOOLS` (system instructions prepend `COURSE_KNOWLEDGE_BASE` except the voice one):

| # | id | name | category | icon | notes |
|---|----|------|----------|------|-------|
| 1 | mindset-reframer | Mindset Reframer | FOUNDATION | Brain | overcome imposter/pricing fear via Personal Power |
| 2 | community-win | Community Win Post | FOUNDATION | Trophy | Skool weekly celebration post, emojis |
| 3 | asset-strategist | Strategic Asset Map | WEEK1 | Clapperboard | 5 assets as a table; offensive vs defensive |
| 4 | interview-generator | Interview Question Generator | WEEK1 | MessageSquare | 5-7 deep-dive questions |
| 5 | website-copy | Agency Website Copy | WEEK1 | Layout | hero/subhead/who-we-help/CTA |
| 6 | offer-builder | High-Ticket Offer Builder | WEEK1 | Package | Transformation one-off + Growth Partner retainer |
| 7 | outreach-writer | Mega-Value Outreach Writer | WEEK2 | Send | 3 variations: warm, cold value-first, video message script |
| 8 | content-scheduler | Viral Content Scheduler | WEEK2 | Calendar | 7-day plan: 3 value, 1 hand-raiser, 1 lifestyle |
| 9 | sales-page-builder | High-Converting Sales Page | WEEK2 | Globe | headline "How to X without Y", value stack with $ values, 3 invented testimonials, 2 pricing tiers |
| 10 | deep-dive-diagnostic | Deep Dive Diagnostic | WEEK3 | Search | 1-hour agenda, 3 golden questions, pain->offer transition |
| 11 | sales-script | Earn The Deal Script | WEEK3 | FileText | 5 diagnostic questions + transition script |
| 12 | pricing-simulator | Pricing Defender (Voice Sim) | WEEK3 | Mic | `isVoice: true`; promptTemplate returns "(System auto-configured for Voice Mode)" |
| 13 | contract-clauses | Contract Safeguards | WEEK4 | Shield | pre-production boundary, revision limits, payment schedule |
| 14 | onboarding-flow | New Client Onboarding | WEEK4 | ClipboardCheck | contract/payment, asset collection, scheduling, expectations |
| 15 | conflict-resolver | Client Conflict Resolver | WEEK4 | Zap | scope-creep / unhappy-client scripts; firm but helpful |
| 16 | sop-generator | Savage Systems SOP Builder | WEEK4 | Settings | delegation-ready SOP for VA |
| 17 | profit-allocator | Profit First Calculator | BONUS | PieChart | exact dollar splits for profit/tax/owner pay/opex |

The shipped `TOOLS` array contains exactly these 17 entries — match it exactly (all ids, categories, and icons verbatim).

Pricing Defender persona (its own systemInstruction, NOT knowledge-base prefixed): skeptical business owner "Alex" interested but price-averse; says things like "That sounds expensive for just videos" / "I can get a videographer for cheaper"; opens with "Okay, I see the proposal, but honestly, this price seems really high compared to what I usually pay for videos."; keeps replies under 2 sentences.

## Screens and UX (build in this order)

### Phase 1 — Shell
1. `index.html`: title "Content Strategist Accelerator"; Tailwind CDN script; Inter font (wght 300-700); body font Inter, background `#0f172a`, text `#f8fafc`; custom webkit scrollbar (8px, track `#1e293b`, thumb `#475569` radius 4, hover `#64748b`); import map; `#root` div. `index.tsx`: `createRoot`, StrictMode, error if root missing.
2. `components/ui/Button.tsx`: variants primary (indigo-600 hover:indigo-500, white text, shadow-lg shadow-indigo-500/20), secondary (slate-800/700), outline, ghost; base "px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"; `isLoading` shows a spinner SVG + "Processing...".
3. `components/Layout.tsx`: full-height slate-900 shell. Desktop sidebar (w-64, slate-950, border-slate-800): logo = indigo-500 rounded-lg square with BookOpen icon + bold "Strategist AI"; nav items Dashboard (`/`, LayoutDashboard icon) and My Business Context (`/context`, User icon) shown only when `hasContext`; active = indigo-600/10 bg, indigo-400 text, indigo-600/20 border; bottom "Reset Data" (LogOut icon) in slate-400 hover red-400/red-950-20. Mobile: slate-950 header with Menu/X toggle + full-screen overlay nav. Main area: scrollable, max-w-6xl, p-4 md:p-8.
4. `App.tsx`: HashRouter; on mount load context from IndexedDB (full-screen slate-950 "Loading..." while pending); routes `/` -> Dashboard or `<Navigate to="/context">`; `/context` -> ContextSetup (no context) else ContextView; `*` -> `/`. Reset = `window.confirm` then `clearData()` + context null.

### Phase 2 — Context
5. `pages/ContextSetup.tsx`: max-w-3xl centered; heading "Initialize Your Strategy"; subtext "Instead of filling out a boring form, just dump your brain below..."; slate-950 card (border-slate-800, rounded-xl, p-8); label "Describe your business, offer, and challenges:"; required textarea min-h 300px, slate-900 bg, pre-filled `DEFAULT_DESCRIPTION` (a long free-form example describing a product idea — paraphrase: tool for devotional singing communities with backing tracks, lyrics, tanpura/tabla, pitch tools, ~$30/seat, struggle = personas/market research); submit button "Analyze & Build Strategy" with Wand2 icon. On submit: extraction prompt asking for JSON with fields `name` (creative short business name), `niche`, `targetAudience`, `coreOfferIdea`, `pricePointTarget` (stated or suggested high-ticket), `currentStruggle`; system instruction "You are a data extraction bot. Output valid JSON only."; model `gemini-3-flash-preview`; strip ```json fences; `JSON.parse`; defaults `My Business` / `General` / `Clients` / `Services` / `$2000` / `Growth`; save; set state; navigate `/`. Error banner: red-900/20, red-500/50 border, "Could not analyze the text. Please try again or check your API Key." Footer note: "Your answers will be securely saved in your browser (IndexedDB)."
6. `pages/ContextView.tsx`: max-w-5xl. Business identity card (slate-950, rounded-2xl, p-8, indigo blur-3xl accent circle top-right) with Edit Context (Edit3) toggle into an inline form saving via `saveContext` then `window.location.reload()`; below, full generation history grouped/listed with tool icon + name + date, click to expand (MarkdownRenderer), delete with confirm (stopPropagation), per-item delete via `deleteResult`.

### Phase 3 — Gemini services
7. Implement `geminiService.ts` exactly as specified above.

### Phase 4 — Dashboard
8. `pages/Dashboard.tsx`: two-column (lg:flex-row; left lg:w-1/3 scrollable with pb-20, right flex-1). Height `calc(100vh-100px)`.
   - **Left:** "Course Toolkit" h2; categories as small indigo-400 uppercase tracking-wider headers; each tool a full-width text-left p-4 rounded-xl border button: normal = slate-800/50 border-slate-700 hover slate-800/600; selected = indigo-600/10 bg, indigo-500 border, shadow-lg shadow-indigo-900/20; voice tools get a gradient slate-800->indigo-900/20 card with a red "Live Sim" corner badge (top-right, red-500/20 bg, red-300 text, rounded-bl-lg). Icon in rounded-lg p-2 tile (selected: indigo-500 bg white; voice: indigo-900/50 indigo-300; else slate-700/slate-300); name + one-line clamped description.
   - **Right (empty state):** centered LayoutDashboard icon 48px 50% opacity, "Select a module to begin", helper text.
   - **Right (tool selected):** header (slate-900/50, p-6): tool icon + name (2xl bold white), description, category chip (text before ':'). Content area streams the result via MarkdownRenderer with auto-scroll (`scrollIntoView` on result change). Sticky top-right action row (backdrop-blur bg-slate-800/90, pointer-events-none container, pointer-events-auto buttons): Back (ArrowLeft), Listen/Stop Audio (Volume2/Square; hidden for voice tools), Export (Download; downloads `<Tool_Name>_Strategy.md` blob), Copy (Copy/Check, 2s feedback). Empty-result state: Sparkles icon, "Ready to generate insights for **{context.name}**" + "Previous Versions" list (last 3 for this tool, click loads content into view, "+N more in History tab").
   - **Footer (slate-900, p-6):** before result: full-width "Generate Strategy" (Wand2) or "Start Voice Roleplay" (Mic, indigo->purple gradient). After a non-voice result: refinement input (placeholder "Refine this result (e.g., 'Make it shorter', 'Add more pricing details')", Enter submits) + Send button; refinement prompt = previous result in triple quotes + "The user wants to refine this with the following instruction: ... Rewrite the content incorporating this change. Return the full updated content."
   - **Generation:** `streamText('gemini-3-flash-preview', prompt, systemInstruction, setResult)`; on success save `GeneratedResult` (id `Date.now().toString()`), refresh history, clear refinement input; on error append "[Error generating response. Please check API key.]".
   - **TTS:** Listen -> `generateSpeech(result.substring(0, 4000))`; decode base64 -> Uint8Array -> `decodeAudioData` on a cached AudioContext; BufferSource with `onended`; stop toggles. Failure: alert "Could not generate audio. Please try again with a shorter text."
9. `components/MarkdownRenderer.tsx`: `prose prose-invert prose-indigo max-w-none` with a long tailwind class list (headings slate-100 bold; h1 3xl h2 2xl h3 xl indigo-400; p slate-300 relaxed; strong indigo-300; blockquote indigo-500 left border on slate-900/50 rounded-r; tables full-width with slate-900 thead, indigo-400 th, bordered cells; pre slate-900 bordered rounded-xl; hr slate-800); components: table wrapped in overflow-x-auto rounded bordered div; anchors indigo-400 underline target=_blank rel=noopener.

### Phase 5 — Voice simulator
10. `components/LivePricingSimulator.tsx` (modal, fixed inset-0, black/80 backdrop-blur, centered slate-900 rounded-2xl card): status ring w-24 h-24 rounded-full — connected: green-500/20 + green-400 pulse + Volume2 icon; connecting: yellow; idle: slate-800 + Mic. Title = tool name. Status copy: idle "Click start to begin the roleplay. Make sure your microphone is ready."; connecting "Connecting to Gemini Live..."; connected "Session Active. Speak clearly. 'Alex' is listening."; error "Connection failed. Please check permissions and try again." Buttons: Start/End (red-600) + ghost Close. Session: `ai.live.connect` on `gemini-2.5-flash-native-audio-preview-12-2025` with `responseModalities: [Modality.AUDIO]`, tool's systemInstruction, voice `Puck`. Two AudioContexts: input 16 kHz (getUserMedia -> MediaStreamSource -> ScriptProcessorNode 4096x1x1; onaudioprocess converts Float32->Int16->Uint8->base64, sends `sendRealtimeInput({media:{mimeType:'audio/pcm;rate=16000',data}})`); output 24 kHz (GainNode -> destination; messages decode base64 Int16 mono -> AudioBuffer, scheduled at running `nextStartTime`, gapless). `serverContent.interrupted` -> stop all sources, reset nextStartTime. `stopSession` closes session, stops tracks, disconnects processor, closes contexts, clears sources; also on unmount.

## UI/UX design decisions (complete)

- Dark theme only: slate-950 page/cards on slate-900 body; indigo accent family; no light mode.
- Inter font; tight tracking on brand text ("tracking-tight").
- Rounded-xl cards, rounded-2xl work panels/modals; generous p-6/p-8.
- Category headers: `text-sm font-semibold text-indigo-400 uppercase tracking-wider`.
- Custom slim scrollbar (see index.html) — including `custom-scrollbar` class hooks.
- Streaming-first: results appear progressively with smooth auto-scroll; history saved automatically.
- Everything-is-markdown: GFM tables, blockquotes, links styled via prose-invert overrides.
- Sticky floating action row over content (backdrop blur) instead of a toolbar.
- Refinement as a chat-like single input in the footer, not a thread — each refinement rewrites the full content.
- Destructive actions confirmed via `window.confirm` (reset, delete history item, edit-save reload).
- Mobile: sidebar collapses to header + full-screen overlay menu; dashboard stacks (flex-col).
- Voice tool visually distinct everywhere (badge, gradient card, gradient CTA).
- App gates on context existence — Dashboard is unreachable until onboarding completes; sidebar nav hidden until then.

## Acceptance criteria

1. `npm install && npm run dev` serves on :3000; app loads with no console errors beyond the Tailwind CDN production warning.
2. Fresh visit redirects `/#/` -> `/#/context`; submitting the brain-dump (with valid `GEMINI_API_KEY`) produces a parsed context and lands on the Dashboard with all 6 fields persisted (reload survives).
3. Dashboard lists all TOOLS under the six categories with correct icons; selecting one shows header, description, and category chip.
4. Any non-voice tool: Generate streams markdown into the pane; result is saved (appears in Previous Versions and in ContextView history); Refine with "Make it shorter" rewrites and resaves; Copy flips to "Copied"; Export downloads a `.md` file named after the tool.
5. Listen synthesizes audio and plays; Stop halts it; switching tools stops audio.
6. Pricing Defender: Generate opens the simulator; Start (after mic permission) reaches "Session Active"; speaking produces audible "Alex" replies; barge-in (speaking while it talks) interrupts playback; End/Close fully releases mic and audio contexts.
7. ContextView shows the identity card; Edit -> save persists and reloads; deleting a history item removes it; Reset Data (with confirm) wipes everything and returns to onboarding.
8. `npm run build` exits 0 and `dist/` is produced.
9. No secrets in the repo: `.env.local` is gitignored (`*.local`); only the env var NAME `GEMINI_API_KEY` appears in docs/scripts.
