# 004 — Voice roleplay over the Gemini Live API

**Status:** accepted (from the bootstrap commit `22ecac1`)

## Context

Week 3 of the course teaches value-based pricing and defending your price. The
killer feature for practicing this is not another text generator — it is a
live conversation with a skeptical client.

## Decision

Two distinct audio features were built, sharing helper code but not a service:

1. **TTS playback** (`services/geminiService.ts::generateSpeech`): any
   generated text result can be listened to. Model
   `gemini-2.5-flash-preview-tts`, voice `Kore`, input capped at 4000 chars,
   base64 PCM decoded and played through a cached `AudioContext` in
   `Dashboard.tsx`.

2. **Live voice roleplay** (`components/LivePricingSimulator.tsx`): the
   `pricing-simulator` tool (`isVoice: true`) opens a full-duplex session via
   `ai.live.connect` on model
   `gemini-2.5-flash-native-audio-preview-12-2025`, voice `Puck`. The tool's
   `systemInstruction` defines the persona "Alex", a skeptical business owner
   whose opening line is fixed ("...this price seems really high compared to
   what I usually pay for videos") and who is instructed to keep replies under
   two sentences. Audio plumbing:
   - mic via `getUserMedia`, captured with a (deprecated)
     `ScriptProcessorNode` on a 16 kHz `AudioContext`;
   - each 4096-sample frame converted Float32 -> Int16 PCM -> base64 and sent
     with `session.sendRealtimeInput({ media: { mimeType:
     'audio/pcm;rate=16000', data } })`;
   - model audio arrives as base64 PCM, is manually de-interleaved into an
     `AudioBuffer` on a separate 24 kHz context, and scheduled back-to-back
     with a running `nextStartTime` so chunks gaplessly queue;
   - `serverContent.interrupted` stops all scheduled sources (barge-in).

   Teardown (`stopSession`) closes the session, stops tracks, disconnects the
   processor, closes both audio contexts, and clears the source set — invoked
   on unmount and on every state change that could conflict.

## Consequences

**Good:** the simulator is a genuine differentiator — real-time objection
handling practice, mic-to-voice, with barge-in. Persona changes are pure
prompt changes in `constants.ts`.

**Bad / risks:** `ScriptProcessorNode` is deprecated and janky on the main
thread (AudioWorklet is the modern path); the model name is a dated preview
string; sample rates (16k in / 24k out) and mono channel count are hardcoded
to match the specific preview model; and the component builds its own
`GoogleGenAI` client from `process.env.API_KEY` rather than reusing the
service layer, so a future server-proxy refactor must find it too.
