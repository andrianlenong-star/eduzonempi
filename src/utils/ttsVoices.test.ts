import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpeechStyleInstruction,
  splitNarrationSentences,
  validateTtsRequestBody,
} from './ttsVoices.ts';

test('validateTtsRequestBody strips HTML tags and defaults invalid voices safely', () => {
  const result = validateTtsRequestBody({
    text: '<h2>Halo Siswa!</h2> <p>Mari belajar <b>ekosistem</b>.</p>',
    voiceName: 'UnknownVoice',
    styleKey: 'storyteller',
    language: 'id-ID',
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.text, 'Halo Siswa! Mari belajar ekosistem.');
    assert.equal(result.data.voiceName, 'Kore');
    assert.equal(result.data.styleKey, 'storyteller');
    assert.equal(result.data.language, 'id-ID');
    assert.ok(result.data.styleInstruction.includes('Indonesian'));
  }
});

test('validateTtsRequestBody rejects empty or overly long text', () => {
  const empty = validateTtsRequestBody({ text: '   <div></div>   ' });
  assert.equal(empty.ok, false);

  const tooLong = validateTtsRequestBody({ text: 'a'.repeat(2005) });
  assert.equal(tooLong.ok, false);
});

test('buildSpeechStyleInstruction generates English instruction for en-GB', () => {
  const instruction = buildSpeechStyleInstruction('studio_narrator', 'en-GB');
  assert.ok(instruction.includes('Cambridge International English'));
  assert.ok(instruction.includes('Avoid robotic'));
});

test('splitNarrationSentences splits paragraphs cleanly and removes HTML', () => {
  const sentences = splitNarrationSentences(
    '<p>Kalimat pertama! Kalimat kedua?</p>\nKalimat ketiga.',
  );
  assert.deepEqual(sentences, [
    'Kalimat pertama!',
    'Kalimat kedua?',
    'Kalimat ketiga.',
  ]);
});
