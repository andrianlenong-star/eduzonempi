export type TTSVoiceName = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';

export type TTSStyleKey =
  | 'studio_narrator'
  | 'storyteller'
  | 'energetic_teacher'
  | 'calm_documentary';

export type TTSLanguage = 'id-ID' | 'en-GB';

export interface VoicePersona {
  voiceName: TTSVoiceName;
  displayName: string;
  roleLabel: string;
  description: string;
  badgeColor: string;
}

export interface NarrationStyleOption {
  key: TTSStyleKey;
  label: string;
  description: string;
  instruction: string;
}

export const VOICE_PERSONAS: VoicePersona[] = [
  {
    voiceName: 'Kore',
    displayName: 'Nadia (Studio Pro)',
    roleLabel: 'Penutur Edukasi Hangat',
    description: 'Jernih, natural, artikulasi lembut setara voiceover profesional.',
    badgeColor: 'bg-indigo-100 text-indigo-800',
  },
  {
    voiceName: 'Zephyr',
    displayName: 'Rani (Ekspresif)',
    roleLabel: 'Presenter Interaktif & Ceria',
    description: 'Hangat, komunikatif, memancing rasa ingin tahu siswa.',
    badgeColor: 'bg-emerald-100 text-emerald-800',
  },
  {
    voiceName: 'Puck',
    displayName: 'Bima (Energik)',
    roleLabel: 'Narator Muda & Dinamis',
    description: 'Akrab, antusias, cocok untuk gamifikasi dan eksperimen sains.',
    badgeColor: 'bg-amber-100 text-amber-800',
  },
  {
    voiceName: 'Charon',
    displayName: 'Arif (Dokumenter)',
    roleLabel: 'Narator Tenang & Berwibawa',
    description: 'Resonansi dalam, stabil, sangat natural untuk materi konseptual.',
    badgeColor: 'bg-slate-200 text-slate-800',
  },
  {
    voiceName: 'Fenrir',
    displayName: 'Dimas (Tutor Jelas)',
    roleLabel: 'Instruktur Tegas & Terstruktur',
    description: 'Lugas, presisi, ideal untuk penjelasan langkah demi langkah.',
    badgeColor: 'bg-purple-100 text-purple-800',
  },
];

export const NARRATION_STYLES: NarrationStyleOption[] = [
  {
    key: 'studio_narrator',
    label: 'Penutur Profesional (Studio Grade)',
    description: 'Intonasi alami, jeda napas halus, tidak kaku/robotik.',
    instruction:
      'Speak like a warm, top-tier studio voiceover narrator (ElevenLabs professional quality) with natural human prosody, subtle breathing pauses, smooth phrasing, and engaging clarity. Avoid robotic or flat delivery.',
  },
  {
    key: 'storyteller',
    label: 'Pendongeng Hangat (Storytelling)',
    description: 'Mengalir lembut, penuh penghayatan dan ramah anak.',
    instruction:
      'Speak like a warm, expressive educational storyteller reading to students, with gentle emotional inflection, natural pauses at commas and periods, and comforting human warmth.',
  },
  {
    key: 'energetic_teacher',
    label: 'Guru Ceria & Interaktif',
    description: 'Bersemangat, memotivasi, cocok untuk kuis dan apersepsi.',
    instruction:
      'Speak like an enthusiastic, friendly, inspiring classroom teacher with bright vocal energy, clear emphasis on key terms, and natural conversational rhythm.',
  },
  {
    key: 'calm_documentary',
    label: 'Dokumenter Tenang & Berwibawa',
    description: 'Tempo terukur, jernih, penuh penekanan konsep.',
    instruction:
      'Speak like a calm, articulate science documentary narrator with rich vocal resonance, unhurried phrasing, and crystal-clear pronunciation.',
  },
];

const VALID_VOICE_NAMES = new Set<string>(VOICE_PERSONAS.map((v) => v.voiceName));
const STYLE_MAP = new Map<string, NarrationStyleOption>(
  NARRATION_STYLES.map((s) => [s.key, s]),
);

export interface ValidatedTtsRequest {
  text: string;
  voiceName: TTSVoiceName;
  styleKey: TTSStyleKey;
  language: TTSLanguage;
  styleInstruction: string;
}

export function buildSpeechStyleInstruction(
  styleKey: TTSStyleKey,
  language: TTSLanguage,
): string {
  const styleOption = STYLE_MAP.get(styleKey) || NARRATION_STYLES[0];
  const languageDirective =
    language === 'en-GB'
      ? 'Deliver in natural, fluent Cambridge International English pronunciation.'
      : 'Deliver in natural, fluent standard Indonesian (Bahasa Indonesia) with authentic native intonation and clear pronunciation of any English terms.';
  return `${styleOption.instruction} ${languageDirective}`;
}

export function validateTtsRequestBody(raw: unknown): {
  ok: true;
  data: ValidatedTtsRequest;
} | {
  ok: false;
  error: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Payload permintaan TTS tidak valid.' };
  }

  const body = raw as Record<string, unknown>;
  const rawText = typeof body.text === 'string' ? body.text.trim() : '';
  // Strip any accidental HTML tags so tags are never read aloud
  const cleanText = rawText
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) {
    return { ok: false, error: 'Teks narasi tidak boleh kosong.' };
  }
  if (cleanText.length > 2000) {
    return { ok: false, error: 'Teks narasi maksimal 2000 karakter per permintaan.' };
  }

  const rawVoice = typeof body.voiceName === 'string' ? body.voiceName : 'Kore';
  const voiceName: TTSVoiceName = VALID_VOICE_NAMES.has(rawVoice)
    ? (rawVoice as TTSVoiceName)
    : 'Kore';

  const rawStyle = typeof body.styleKey === 'string' ? body.styleKey : 'studio_narrator';
  const styleKey: TTSStyleKey = STYLE_MAP.has(rawStyle)
    ? (rawStyle as TTSStyleKey)
    : 'studio_narrator';

  const rawLang = typeof body.language === 'string' ? body.language : 'id-ID';
  const language: TTSLanguage = rawLang === 'en-GB' ? 'en-GB' : 'id-ID';

  return {
    ok: true,
    data: {
      text: cleanText,
      voiceName,
      styleKey,
      language,
      styleInstruction: buildSpeechStyleInstruction(styleKey, language),
    },
  };
}

export function splitNarrationSentences(rawText: string): string[] {
  const cleaned = rawText
    .replace(/<[^>]*>/g, ' ')
    .replace(/[ \t]+([.,!?;:])/g, '$1')
    .replace(/\r\n/g, '\n')
    .trim();
  if (!cleaned) return [];

  const lines = cleaned
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const sentences: string[] = [];
  for (const line of lines) {
    const parts = line.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
    if (parts) {
      for (const part of parts) {
        const trimmed = part.trim();
        if (trimmed) sentences.push(trimmed);
      }
    }
  }
  return sentences;
}
