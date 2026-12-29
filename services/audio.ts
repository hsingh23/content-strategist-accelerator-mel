/** Sample rate of the raw PCM16 audio that Gemini TTS and the Live API return. */
export const GEMINI_SAMPLE_RATE = 24000;

/** Decodes base64 mono PCM16. It has no header, so AudioContext.decodeAudioData rejects it. */
export const pcm16ToAudioBuffer = (base64: string, ctx: BaseAudioContext): AudioBuffer => {
  const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  const samples = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
  const buffer = ctx.createBuffer(1, samples.length, GEMINI_SAMPLE_RATE);
  const channel = buffer.getChannelData(0);
  samples.forEach((sample, i) => { channel[i] = sample / 32768; });
  return buffer;
};
