import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  NARRATION_STYLES,
  TTSLanguage,
  TTSStyleKey,
  TTSVoiceName,
  VOICE_PERSONAS,
  splitNarrationSentences,
} from '../utils/ttsVoices.ts';

type DemoPresetMode = 'id' | 'en' | 'custom';
type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused';

const INDONESIA_DEMO_SENTENCES = [
  'Selamat datang di Media Pembelajaran Interaktif EduZone!',
  'Hari ini kita akan menjelajahi bagaimana ekosistem bekerja menjaga keseimbangan alam.',
  'Tumbuhan hijau berperan sebagai produsen yang mengolah cahaya matahari menjadi energi makanan melalui fotosintesis.',
  'Hewan herbivora seperti kelinci memakan tumbuhan, lalu hewan karnivora menjaga populasi tetap seimbang.',
  'Dengan memahami rantai makanan, kita belajar mengapa setiap makhluk hidup di bumi saling membutuhkan.',
];

const CAMBRIDGE_DEMO_SENTENCES = [
  'Welcome to EduZone Interactive Learning Media for Cambridge Science!',
  'Today, let us explore how green plants capture sunlight to produce energy through photosynthesis.',
  'Inside every leaf, tiny chloroplasts transform water and carbon dioxide into glucose and fresh oxygen.',
  'Every living organism in a food web plays a vital role in keeping our planet balanced and thriving.',
];

const DEFAULT_CUSTOM_TEXT =
  'Tahukah kamu mengapa langit tampak biru di siang hari? Cahaya matahari terdiri dari berbagai warna pelangi, dan warna biru tersebar paling luas saat bertemu partikel udara di atmosfer bumi.';

export default function LiveTTSDemo() {
  const [presetMode, setPresetMode] = useState<DemoPresetMode>('id');
  const [customText, setCustomText] = useState<string>(DEFAULT_CUSTOM_TEXT);
  const [voiceName, setVoiceName] = useState<TTSVoiceName>('Kore');
  const [styleKey, setStyleKey] = useState<TTSStyleKey>('studio_narrator');
  const [speechRate, setSpeechRate] = useState<number>(1.0);

  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [activeSentence, setActiveSentence] = useState<number>(-1);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Pilih karakter penutur dan klik Putar Narasi untuk mendengar suara studio AI yang natural.',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const playbackSessionRef = useRef<number>(0);
  const speechRateRef = useRef<number>(speechRate);
  speechRateRef.current = speechRate;

  const language: TTSLanguage = presetMode === 'en' ? 'en-GB' : 'id-ID';

  const sentences = useMemo(() => {
    if (presetMode === 'id') return INDONESIA_DEMO_SENTENCES;
    if (presetMode === 'en') return CAMBRIDGE_DEMO_SENTENCES;
    return splitNarrationSentences(customText);
  }, [presetMode, customText]);

  const selectedPersona = useMemo(
    () => VOICE_PERSONAS.find((v) => v.voiceName === voiceName) || VOICE_PERSONAS[0],
    [voiceName],
  );

  const stopPlayback = (customStatus?: string) => {
    playbackSessionRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlaybackState('idle');
    setActiveSentence(-1);
    if (customStatus) {
      setStatusMessage(customStatus);
    } else {
      setStatusMessage('Audio dihentikan.');
    }
  };

  useEffect(() => {
    return () => {
      playbackSessionRef.current += 1;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const fetchNeuralAudio = async (
    text: string,
    targetVoice: TTSVoiceName,
    targetStyle: TTSStyleKey,
    targetLang: TTSLanguage,
    signal?: AbortSignal,
  ): Promise<string> => {
    const cacheKey = `${targetVoice}::${targetStyle}::${targetLang}::${text}`;
    const cached = audioCacheRef.current.get(cacheKey);
    if (cached) return cached;

    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        text,
        voiceName: targetVoice,
        styleKey: targetStyle,
        language: targetLang,
      }),
    });

    const payload = (await response.json()) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };

    if (!response.ok || !payload.audioBase64) {
      throw new Error(
        payload.error || 'Gagal menghasilkan audio suara natural dari server.',
      );
    }

    const dataUri = `data:${payload.mimeType || 'audio/wav'};base64,${payload.audioBase64}`;
    audioCacheRef.current.set(cacheKey, dataUri);
    return dataUri;
  };

  const playSentenceAtIndex = async (
    index: number,
    list: string[],
    targetVoice: TTSVoiceName,
    targetStyle: TTSStyleKey,
    targetLang: TTSLanguage,
  ) => {
    if (index >= list.length) {
      stopPlayback('Selesai membacakan seluruh materi.');
      return;
    }

    const sessionId = ++playbackSessionRef.current;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setActiveSentence(index);
    setPlaybackState('loading');
    setStatusMessage(
      `Menyiapkan suara studio ${selectedPersona.displayName} (kalimat ${index + 1}/${list.length})...`,
    );

    try {
      const audioSrc = await fetchNeuralAudio(
        list[index],
        targetVoice,
        targetStyle,
        targetLang,
        controller.signal,
      );

      if (playbackSessionRef.current !== sessionId) return;

      // Pre-fetch the next sentence in background so transitions are seamless
      if (index + 1 < list.length) {
        fetchNeuralAudio(
          list[index + 1],
          targetVoice,
          targetStyle,
          targetLang,
        ).catch(() => {});
      }

      const audio = new Audio(audioSrc);
      audio.playbackRate = speechRateRef.current;
      audio.preservesPitch = true;
      audioRef.current = audio;

      audio.onended = () => {
        if (playbackSessionRef.current !== sessionId) return;
        playSentenceAtIndex(index + 1, list, targetVoice, targetStyle, targetLang);
      };

      audio.onerror = () => {
        if (playbackSessionRef.current !== sessionId) return;
        setErrorMessage('Audio gagal diputar oleh browser.');
        stopPlayback('Gagal memutar audio.');
      };

      setPlaybackState('playing');
      setStatusMessage(
        `Sedang membacakan kalimat ${index + 1} dari ${list.length} (${selectedPersona.displayName})`,
      );
      await audio.play();
    } catch (err) {
      if (playbackSessionRef.current !== sessionId) return;
      if (err instanceof Error && err.name === 'AbortError') return;
      const msg =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memproses suara natural AI.';
      setErrorMessage(msg);
      stopPlayback('Gagal memuat suara AI.');
    }
  };

  const handlePlayOrResume = async () => {
    if (sentences.length === 0) {
      setErrorMessage('Tulis minimal satu kalimat terlebih dahulu untuk dibacakan.');
      return;
    }

    if (playbackState === 'paused' && audioRef.current) {
      try {
        audioRef.current.playbackRate = speechRateRef.current;
        audioRef.current.preservesPitch = true;
        setPlaybackState('playing');
        setStatusMessage(
          `Melanjutkan kalimat ${activeSentence + 1} dari ${sentences.length} (${selectedPersona.displayName})`,
        );
        await audioRef.current.play();
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Gagal melanjutkan pemutaran audio.',
        );
        stopPlayback();
      }
      return;
    }

    const startIdx =
      activeSentence >= 0 && activeSentence < sentences.length ? activeSentence : 0;
    await playSentenceAtIndex(startIdx, sentences, voiceName, styleKey, language);
  };

  const handlePause = () => {
    if (playbackState === 'playing' && audioRef.current) {
      audioRef.current.pause();
      setPlaybackState('paused');
      setStatusMessage('Audio narasi dijeda.');
    }
  };

  const handleRateChange = (newRate: number) => {
    setSpeechRate(newRate);
    speechRateRef.current = newRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = newRate;
      audioRef.current.preservesPitch = true;
    }
  };

  const handleModeChange = (mode: DemoPresetMode) => {
    stopPlayback('Mode teks diubah. Siap memutar suara studio.');
    setErrorMessage(null);
    setPresetMode(mode);
  };

  const handleVoiceChange = (nextVoice: TTSVoiceName) => {
    setVoiceName(nextVoice);
    if (playbackState === 'playing' || playbackState === 'loading') {
      const idx = activeSentence >= 0 ? activeSentence : 0;
      playSentenceAtIndex(idx, sentences, nextVoice, styleKey, language);
    }
  };

  const handleStyleChange = (nextStyle: TTSStyleKey) => {
    setStyleKey(nextStyle);
    if (playbackState === 'playing' || playbackState === 'loading') {
      const idx = activeSentence >= 0 ? activeSentence : 0;
      playSentenceAtIndex(idx, sentences, voiceName, nextStyle, language);
    }
  };

  return (
    <div className="glass-panel rounded-2xl shadow-xl p-6 flex flex-col border-t-4 border-t-emerald-500 min-h-[500px]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 border-b border-gray-200 pb-3">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2">
            <i className="fa-solid fa-microphone-lines text-emerald-600" aria-hidden="true"></i>
            Narator Suara Natural Studio AI
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Didukung Gemini Neural TTS — intonasi manusiawi, hangat, &amp; bebas suara robot.
          </p>
        </div>

        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              playbackState === 'playing'
                ? 'bg-emerald-500 animate-ping'
                : playbackState === 'loading'
                  ? 'bg-amber-500 animate-pulse'
                  : 'bg-gray-400'
            }`}
          ></span>
          {playbackState === 'playing'
            ? 'Sedang Membaca'
            : playbackState === 'loading'
              ? 'Memuat Suara AI'
              : playbackState === 'paused'
                ? 'Dijeda'
                : 'Standby'}
        </span>
      </div>

      {/* Voice Persona & Style Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div>
          <label
            htmlFor="tts-voice-persona"
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            Karakter Penutur (Voice Persona)
          </label>
          <select
            id="tts-voice-persona"
            value={voiceName}
            onChange={(e) => handleVoiceChange(e.target.value as TTSVoiceName)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-800 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          >
            {VOICE_PERSONAS.map((persona) => (
              <option key={persona.voiceName} value={persona.voiceName}>
                {persona.displayName} — {persona.roleLabel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tts-narration-style"
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            Gaya Intonasi &amp; Prosodi
          </label>
          <select
            id="tts-narration-style"
            value={styleKey}
            onChange={(e) => handleStyleChange(e.target.value as TTSStyleKey)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-800 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          >
            {NARRATION_STYLES.map((style) => (
              <option key={style.key} value={style.key}>
                {style.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Material Source Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => handleModeChange('id')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
            presetMode === 'id'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Materi Indonesia (IPAS)
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('en')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
            presetMode === 'en'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Cambridge Science (English)
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('custom')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
            presetMode === 'custom'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Tulis Teks Sendiri
        </button>
      </div>

      {presetMode === 'custom' && (
        <div className="mb-4">
          <label
            htmlFor="tts-custom-input"
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            Masukkan Naskah Materi untuk Diuji dengan Suara Studio AI:
          </label>
          <textarea
            id="tts-custom-input"
            rows={3}
            value={customText}
            onChange={(e) => {
              if (playbackState !== 'idle') stopPlayback();
              setCustomText(e.target.value);
            }}
            placeholder="Ketik atau tempel paragraf materi pembelajaran Anda di sini..."
            className="w-full p-3 rounded-xl border border-gray-300 bg-white text-gray-800 text-xs md:text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
          />
        </div>
      )}

      {/* Audio Controls Bar */}
      <div className="bg-slate-900 text-white p-4 rounded-xl shadow-md mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {playbackState !== 'playing' ? (
            <button
              type="button"
              onClick={handlePlayOrResume}
              disabled={playbackState === 'loading'}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 active:scale-95 text-white font-bold rounded-lg text-xs md:text-sm flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              {playbackState === 'loading' ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Menyiapkan...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-play" aria-hidden="true"></i>{' '}
                  {playbackState === 'paused' ? 'Lanjutkan' : 'Putar Narasi'}
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePause}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold rounded-lg text-xs md:text-sm flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <i className="fa-solid fa-pause" aria-hidden="true"></i> Jeda
            </button>
          )}

          <button
            type="button"
            onClick={() => stopPlayback()}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-gray-200 font-semibold rounded-lg text-xs md:text-sm flex items-center gap-1.5 transition-all border border-slate-700 cursor-pointer"
          >
            <i className="fa-solid fa-stop" aria-hidden="true"></i> Berhenti
          </button>
        </div>

        {/* Speech Rate Controls */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-400 font-medium">Kecepatan:</span>
          <div className="inline-flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
            {[0.8, 1.0, 1.2].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => handleRateChange(rate)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  speechRate === rate
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
            aria-label="Tutup pesan error audio"
          >
            ✕
          </button>
        </div>
      )}

      {/* Status Message */}
      <div className="text-xs text-gray-600 mb-3 flex items-center gap-1.5 italic font-medium">
        {(playbackState === 'playing' || playbackState === 'loading') && (
          <i
            className="fa-solid fa-circle-notch fa-spin text-emerald-500"
            aria-hidden="true"
          ></i>
        )}
        <span>Status Audio: {statusMessage}</span>
      </div>

      {/* Interactive Sentence List with Live Highlighting */}
      <div className="flex-grow p-4 bg-white border border-gray-200 rounded-xl space-y-2.5 shadow-inner">
        {sentences.length === 0 ? (
          <p className="text-xs text-gray-400 italic">
            Belum ada kalimat untuk dibacakan. Masukkan teks pada kolom di atas.
          </p>
        ) : (
          sentences.map((sentence, idx) => {
            const isActive = activeSentence === idx;
            return (
              <button
                key={`${idx}-${sentence.slice(0, 16)}`}
                type="button"
                onClick={() =>
                  playSentenceAtIndex(idx, sentences, voiceName, styleKey, language)
                }
                className={`w-full text-left transition-all p-2.5 rounded-lg leading-relaxed cursor-pointer block ${
                  idx === 0 && presetMode !== 'custom'
                    ? 'text-sm md:text-base font-bold'
                    : 'text-xs md:text-sm'
                } ${
                  isActive
                    ? 'bg-amber-200/90 text-indigo-950 font-semibold shadow-sm ring-2 ring-amber-400'
                    : 'text-gray-700 hover:bg-emerald-50/70'
                }`}
              >
                {sentence}
              </button>
            );
          })
        )}
      </div>

      <div className="mt-3 text-xs text-gray-500 text-center">
        <span>
          Klik <strong>Putar Narasi</strong> atau klik kalimat mana saja untuk mendengar
          suara penutur studio AI ({selectedPersona.displayName}).
        </span>
      </div>
    </div>
  );
}
