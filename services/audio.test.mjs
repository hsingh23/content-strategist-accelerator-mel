import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pcm16ToAudioBuffer } from './audio.ts';

const fakeContext = {
  createBuffer: (channels, length, sampleRate) => {
    const data = new Float32Array(length);
    return { channels, length, sampleRate, getChannelData: () => data };
  },
};
const encode = (bytes) => Buffer.from(bytes).toString('base64');

test('decodes headerless little-endian PCM16 at 24 kHz', () => {
  const buffer = pcm16ToAudioBuffer(encode([0, 0, 0, 64, 0, 128, 255, 127]), fakeContext);
  assert.equal(buffer.sampleRate, 24000);
  assert.equal(buffer.channels, 1);
  assert.deepEqual([...buffer.getChannelData(0)], [0, 0.5, -1, 32767 / 32768]);
});

test('ignores a trailing half sample', () => {
  assert.equal(pcm16ToAudioBuffer(encode([0, 64, 1]), fakeContext).length, 1);
});
