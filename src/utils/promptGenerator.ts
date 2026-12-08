export type MediaType = 'app_game' | 'presentation' | 'module' | 'video_script' | 'quiz' | 'tts_feature';

export type ToneKey = 'fun' | 'formal' | 'storytelling' | 'simple';

export type EducationalPhase =
  | 'fase_a'
  | 'fase_b'
  | 'fase_c'
  | 'umum'
  | 'cambridge_primary'
  | 'cambridge_lower_secondary';

export type SubjectType =
  | 'ipas'
  | 'bahasa_indonesia'
  | 'matematika'
  | 'pancasila'
  | 'bahasa_inggris'
  | 'lainnya'
  | 'cambridge_math'
  | 'cambridge_english'
  | 'cambridge_science'
  | 'cambridge_ict';

export interface PromptInput {
  topic: string;
  audience: string;
  phase?: EducationalPhase;
  subject?: SubjectType;
  mediaType: MediaType;
  objective?: string;
  tone: ToneKey;
  extra?: string;
}

export const phaseLabels: Record<EducationalPhase, string> = {
  fase_a: 'Fase A (Kelas 1 - 2 SD)',
  fase_b: 'Fase B (Kelas 3 - 4 SD)',
  fase_c: 'Fase C (Kelas 5 - 6 SD)',
  umum: 'Umum / Terbuka (SD Kelas 1 - 6)',
  cambridge_primary: 'Cambridge Primary (Stage 1 - 6 / Kelas 1 - 6)',
  cambridge_lower_secondary: 'Cambridge Lower Secondary (Stage 7 - 9 / SMP)',
};

export const subjectLabels: Record<SubjectType, string> = {
  ipas: 'IPAS (Ilmu Pengetahuan Alam & Sosial)',
  bahasa_indonesia: 'Bahasa Indonesia',
  matematika: 'Matematika',
  pancasila: 'Pendidikan Pancasila',
  bahasa_inggris: 'Bahasa Inggris',
  lainnya: 'Mata Pelajaran Lain / Muatan Lokal',
  cambridge_math: 'Mathematics (Math) — Cambridge International Curriculum',
  cambridge_english: 'English — Cambridge International Curriculum',
  cambridge_science: 'Science — Cambridge International Curriculum',
  cambridge_ict: 'ICT (Information & Communication Technology) — Cambridge International Curriculum',
};

export function isCambridgeSelection(subject?: SubjectType, phase?: EducationalPhase): boolean {
  return Boolean(
    (subject && subject.startsWith('cambridge_')) ||
    (phase && phase.startsWith('cambridge_'))
  );
}

export const toneDescriptions: Record<ToneKey, string> = {
  fun: 'menyenangkan, interaktif, memancing rasa ingin tahu, dan menggunakan bahasa yang akrab/ramah',
  formal: 'formal, akademis, menggunakan tata bahasa baku, dan terstruktur dengan rapi',
  storytelling: 'berbasis penceritaan (storytelling) dengan studi kasus atau karakter fiktif untuk memudahkan pemahaman',
  simple: 'sangat sederhana, dijelaskan langkah demi langkah (step-by-step), menggunakan kalimat pendek dan mudah dicerna',
};

export const mediaInstructions: Record<MediaType, string> = {
  tts_feature: `
[INSTRUKSI FORMAT OUTPUT: FITUR TEXT-TO-SPEECH (TTS) NATURAL NEURAL STUDIO UNTUK MPI]
- Bertindaklah sebagai Senior EdTech Web Developer dan Spesialis Audio/Voiceover Pembelajaran Interaktif.
- Buatkan fitur Text-to-Speech (TTS) yang menghasilkan suara manusiawi yang NATURAL, ekspresif, hangat, dan tidak kaku seperti robot—setara kualitas penutur profesional studio (ElevenLabs / Gemini Neural TTS).
- Arsitektur Wajib: Gunakan backend endpoint proxy (misal POST /api/tts) yang memanggil Neural TTS API (seperti Gemini Neural TTS \`gemini-3.8-flash-lite-tts\` via \`@google/genai\` v1beta dengan \`speechMetadata.style\` & \`prebuiltVoiceConfig\`) untuk menghasilkan audio WAV jernih 24kHz, lalu putar di browser via \`HTMLAudioElement\`.
- Fitur WAJIB memenuhi 5 spesifikasi teknis berikut:
  1) KARAKTER PENUTUR & GAYA PROSODI NATURAL:
     - Sediakan pilihan karakter suara (Voice Persona: misal Nadia/Kore, Rani/Zephyr, Bima/Puck, Arif/Charon, Dimas/Fenrir) dan gaya narasi (Penutur Profesional, Pendongeng Hangat, Guru Ceria, Dokumenter).
     - Atur \`speechMetadata.style\` agar intonasi memiliki penekanan emosi alami, jeda napas halus di tanda baca, serta pelafalan Bahasa Indonesia (id-ID) maupun istilah Inggris yang fasih (tidak datar/robotik).
  2) BAR KONTROL AUDIO & KECEPATAN TANPA UBAH NADA:
     - Tombol Play (Putar), Pause (Jeda), Stop (Berhenti), dan indikator status (Memuat Suara Studio, Sedang Membacakan, Dijeda).
     - Kontrol kecepatan bicara 0.8x, 1.0x, dan 1.2x menggunakan \`audio.playbackRate\` dengan \`audio.preservesPitch = true\` agar pitch suara tetap natural.
  3) SOROTAN TEKS REAL-TIME & PRE-FETCHING HALUS:
     - Berikan highlight warna kuning lembut (bg-amber-100 / border-amber-400) pada kalimat yang sedang dibacakan secara sinkron.
     - Terapkan audio caching (Map) dan pre-fetch kalimat berikutnya saat kalimat aktif diputar agar transisi antar kalimat mulus tanpa jeda lama.
  4) BACA OTOMATIS BERTAHAP & PEMBERSIHAN TAG:
     - Pembacaan sistematis dari Judul Materi ke tiap paragraf. Bersihkan tag HTML (<b>, <i>, <button>) sebelum dikirim ke API TTS.
  5) MANAJEMEN STATE, CLEANUP & ERROR HANDLING:
     - Hentikan pemutaran (\`audio.pause()\`), batalkan request \`AbortController\`, dan bersihkan sorotan saat berganti submateri/tab.
     - Tampilkan pesan error yang jelas jika API gagal (tanpa menyembunyikan kegagalan server).
- Berikan output dalam format:
  A) Kode Endpoint Server (Express + \`@google/genai\` Neural TTS) & Komponen Frontend HTML/JS.
  B) Panduan 3 Langkah Cara Memasang ke Proyek MPI.
`,
  app_game: `
[INSTRUKSI FORMAT OUTPUT: APLIKASI WEB CANVAS]
- Bertindaklah sebagai Full-Stack Developer Media Pembelajaran.
- Hasilkan kode aplikasi web (HTML, CSS, dan JavaScript) dalam SATU FILE HTML tunggal (Single-file).
- Jangan memisahkan file CSS atau JS. Gunakan Tailwind CSS (melalui CDN) untuk styling.
- Pastikan UI/UX tampak modern, menarik untuk audiens target, dan responsif (berfungsi baik di HP maupun Laptop).
- Berikan elemen interaktif atau gamifikasi ringan (misalnya: sistem skor, drag & drop, tombol klik interaktif, atau animasi sederhana) agar belajar tidak membosankan.
- Pastikan tidak ada bug, dan kode bisa langsung dijalankan secara mandiri.
`,
  presentation: `
[INSTRUKSI FORMAT OUTPUT: OUTLINE PRESENTASI (CANVA/SLIDES)]
- Buatkan struktur materi yang dipecah per-slide (misalnya: Slide 1, Slide 2, dst).
- Untuk setiap slide, wajib cantumkan: 
  1) Judul Slide yang menarik.
  2) Poin-poin utama (Bullet points) teks yang ringkas dan padat (jangan terlalu banyak teks panjang).
  3) Saran Visual: Ide gambar, ikon, atau layout yang bagus untuk dicari dan ditempatkan di Canva (misal: "Gambar ilustrasi anak memegang bumi").
- Tambahkan catatan kaki untuk pembicara (Speaker Notes) di bawah setiap slide.
`,
  module: `
[INSTRUKSI FORMAT OUTPUT: MODUL/DOKUMEN]
- Format hasil akhirnya sebagai dokumen berstruktur rapi menggunakan Markdown.
- Gunakan Heading (H1, H2, H3), *bold*, dan *italic* dengan tepat untuk memudahkan pembacaan (skimming).
- Sertakan bagian-bagian berikut: 
  1) Pendahuluan & Apersepsi (Mengaitkan dengan pengetahuan awal).
  2) Uraian Materi Inti (dibagi menjadi sub-bab).
  3) Contoh Kasus / Aplikasi di dunia nyata.
  4) Rangkuman / Kesimpulan.
  5) 3-5 Pertanyaan Pemantik untuk diskusi.
`,
  video_script: `
[INSTRUKSI FORMAT OUTPUT: NASKAH VIDEO PEMBELAJARAN]
- Buatkan naskah video pembelajaran dengan format dua kolom atau terstruktur: [VISUAL] dan [AUDIO / VOICEOVER].
- Tentukan durasi estimasi video (misalnya: 3-5 menit).
- Bagian [VISUAL] harus menjelaskan apa yang terlihat di layar (misal: "Animasi pop-up teks besar", "Transisi zoom-in ke gambar planet").
- Bagian [AUDIO] adalah teks yang akan dibacakan oleh narator/pengisi suara.
- Pastikan pembukaan (hook) di 10 detik pertama sangat menarik perhatian audiens.
`,
  quiz: `
[INSTRUKSI FORMAT OUTPUT: KUIS INTERAKTIF]
- Buatkan set asesmen formatif yang terdiri dari minimal 5 pertanyaan.
- Format soal harus bervariasi (Pilihan Ganda, Benar/Salah, dan Isian Singkat).
- YANG PALING PENTING: Untuk setiap soal dan pilihan jawaban, berikan umpan balik (feedback) yang konstruktif. 
  - Jika jawaban benar: Mengapa itu benar?
  - Jika jawaban salah: Jelaskan konsep yang benar tanpa langsung menghakimi.
- Jika berbentuk kode, buatkan mini-web app untuk kuis ini dalam satu file HTML.
`,
};

export const EXAMPLE_DATA: PromptInput = {
  topic: 'Konsep Dasar Tata Surya (Planet-planet dan Karakteristiknya)',
  audience: 'Siswa SMP Kelas 7',
  mediaType: 'app_game',
  objective: 'Siswa dapat mengurutkan planet dari yang terdekat dengan matahari dan menyebutkan 1 ciri khas masing-masing planet.',
  tone: 'fun',
  extra: 'Buatkan UI bertema luar angkasa (warna gelap, ada bintang-bintang). Gunakan emoji planet.',
};

export const EXAMPLE_TTS_DATA: PromptInput = {
  topic: 'Fitur Text-to-Speech (TTS) Suara Penutur Profesional Natural (Setara ElevenLabs) dengan Penyorotan Kalimat untuk MPI',
  audience: 'Siswa Sekolah Dasar (SD) & Pengembang MPI',
  mediaType: 'tts_feature',
  objective: 'Menyediakan narator suara AI berintonasi manusiawi, hangat, dan tidak kaku seperti robot (id-ID & English) lengkap dengan pilihan karakter penutur, kecepatan 0.8x-1.2x tanpa mengubah nada, serta sorotan teks sinkron.',
  tone: 'fun',
  extra: 'Gunakan arsitektur backend /api/tts dengan Gemini Neural TTS (speechMetadata prosody), audio caching + pre-fetch agar transisi mulus, serta pembersihan tag HTML otomatis.',
};

export function validatePromptInput(topic: string, audience: string): { isValid: boolean; errorMessage?: string } {
  const trimmedTopic = topic.trim();
  const trimmedAudience = audience.trim();
  if (!trimmedTopic || !trimmedAudience) {
    return {
      isValid: false,
      errorMessage: "Mohon isi 'Topik Materi' dan 'Target Audiens' terlebih dahulu untuk menghasilkan prompt yang akurat.",
    };
  }
  return { isValid: true };
}

export function generatePromptText(input: PromptInput): string {
  const topic = input.topic.trim();
  const audience = input.audience.trim();
  const objective = input.objective?.trim() || '';
  const toneKey = input.tone;
  const extra = input.extra?.trim() || '';
  const mediaType = input.mediaType;
  const isCambridge = isCambridgeSelection(input.subject, input.phase);
  const phaseText = input.phase
    ? phaseLabels[input.phase]
    : isCambridge
      ? phaseLabels.cambridge_primary
      : 'Kurikulum Merdeka SD (Fase A/B/C)';
  const subjectText = input.subject ? subjectLabels[input.subject] : 'IPAS / Terpadu';

  const curriculumBanner = isCambridge
    ? 'Kurikulum Internasional Cambridge (Cambridge International Curriculum)'
    : 'Kurikulum Merdeka di Indonesia';

  const curriculumPhaseLine = isCambridge
    ? `Cambridge International Curriculum - ${phaseText}`
    : `Kurikulum Merdeka - ${phaseText}`;

  let finalPrompt = `Anda adalah seorang Ahli Desain Instruksional (Instructional Designer) dan Pengembang Multimedia Pembelajaran Interaktif (MPI) tingkat lanjut berbasis ${curriculumBanner}.\n\n`;
  finalPrompt += `Tugas Anda adalah merancang dan menghasilkan media pembelajaran interaktif berkualitas tinggi dengan spesifikasi berikut:\n`;
  finalPrompt += `🔹 Topik Materi: ${topic}\n`;
  finalPrompt += `🔹 Target Audiens: ${audience}\n`;
  finalPrompt += `🔹 Kurikulum & ${isCambridge ? 'Stage' : 'Fase'}: ${curriculumPhaseLine}\n`;
  finalPrompt += `🔹 Mata Pelajaran: ${subjectText}\n`;

  if (objective) {
    finalPrompt += `🔹 Tujuan Pembelajaran${isCambridge ? ' (Learning Objectives)' : ''}: ${objective}\n`;
  }

  const toneText = toneDescriptions[toneKey] || toneDescriptions.fun;
  finalPrompt += `🔹 Gaya Bahasa: Gunakan gaya penyampaian yang ${toneText}.\n\n`;

  finalPrompt += `📌 3 PILAR UTAMA MEDIA PEMBELAJARAN INTERAKTIF (WAJIB TERPENUHI):\n`;
  if (isCambridge) {
    finalPrompt += `1. EKSPLORASI KONSEP (CAMBRIDGE INQUIRY): Sajikan materi selaras Cambridge Learning Objectives dengan struktur Apersepsi (pertanyaan pemantik berbasis inkuiri), Konsep Inti (sertakan istilah kunci bahasa Inggris yang tepat), dan Rangkuman Poin Penting.\n`;
    finalPrompt += `2. SIMULASI INTERAKTIF: Sertakan mekanisme aktivitas langsung (slider, tombol aksi, drag-and-drop, atau eksperimen virtual) dengan reaksi visual dan feedback edukatif untuk mendorong active learning.\n`;
    finalPrompt += `3. ASESMEN FORMATIF TERKORELASI: Sajikan soal latihan C1-C4 berstandar Cambridge Assessment yang 100% selaras dengan materi dan simulasi di atas, dilengkapi opsi pengecoh masuk akal serta pembahasan edukatif.\n\n`;
  } else {
    finalPrompt += `1. EKSPLORASI KONSEP: Sajikan bahasa ramah anak dengan struktur Apersepsi (pertanyaan pemantik kehidupan nyata), Konsep Inti, dan Rangkuman Poin Penting.\n`;
    finalPrompt += `2. SIMULASI INTERAKTIF: Sertakan mekanisme aktivitas langsung (slider, tombol aksi, drag-and-drop, atau eksperimen virtual) dengan reaksi visual dan feedback edukatif.\n`;
    finalPrompt += `3. ASESMEN FORMATIF TERKORELASI: Sajikan soal latihan C1-C4 yang 100% selaras dengan materi dan simulasi di atas, dilengkapi opsi pengecoh masuk akal serta pembahasan edukatif.\n\n`;
  }

  if (extra) {
    finalPrompt += `🔹 Catatan/Instruksi Tambahan dari saya: ${extra}\n\n`;
  }

  const mediaText = mediaInstructions[mediaType] || mediaInstructions.app_game;
  finalPrompt += mediaText;

  return finalPrompt;
}

/**
 * Returns complete, production-ready source code for the Neural AI Studio TTS component
 * (Natural human-like voiceover via /api/tts powered by Gemini Neural TTS, no robotic voice).
 */
export function getReadyToUseTTSCode(): string {
  return `<!-- ========================================================
     MODUL NEURAL AI TEXT-TO-SPEECH (TTS) STUDIO EDUZONE MPI
     Created by: ANDRIAN, S.S.Gr.
     Fitur: Suara Natural Penutur Profesional (Anti-Robot),
     Pilihan Voice Persona, Cache + Pre-fetch, 0.8x-1.2x, Highlight
     ======================================================== -->

<div id="eduzone-tts-module" class="w-full max-w-3xl mx-auto my-6 p-5 bg-white rounded-2xl shadow-lg border border-indigo-100">
  <!-- Bar Kontrol Audio -->
  <div class="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-gray-100">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/>
        </svg>
      </div>
      <div>
        <h4 class="font-bold text-gray-800 text-sm">Narator Studio AI (Suara Natural)</h4>
        <p id="tts-status" class="text-xs text-gray-500 font-medium">Siap membacakan materi dengan intonasi alami</p>
      </div>
    </div>

    <!-- Tombol Audio, Karakter Penutur & Pengatur Kecepatan -->
    <div class="flex flex-wrap items-center gap-2">
      <button id="tts-btn-play" onclick="eduzoneNeuralTTS.play()" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer">
        <svg class="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M4 4l12 6-12 6z"/></svg> Putar
      </button>
      <button id="tts-btn-pause" onclick="eduzoneNeuralTTS.pause()" class="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-all hidden cursor-pointer">
        <svg class="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5 4h3v12H5zm7 0h3v12h-3z"/></svg> Jeda
      </button>
      <button id="tts-btn-stop" onclick="eduzoneNeuralTTS.stop()" class="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer">
        <svg class="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M4 4h12v12H4z"/></svg> Berhenti
      </button>

      <!-- Pilih Penutur Profesional -->
      <select id="tts-voice-select" onchange="eduzoneNeuralTTS.setVoice(this.value)" class="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-gray-50 text-gray-700 outline-none cursor-pointer">
        <option value="Kore" selected>Nadia (Studio Pro)</option>
        <option value="Zephyr">Rani (Ekspresif)</option>
        <option value="Puck">Bima (Energik)</option>
        <option value="Charon">Arif (Dokumenter)</option>
        <option value="Fenrir">Dimas (Tutor Jelas)</option>
      </select>

      <!-- Selector Kecepatan (Pitch Tetap Alami) -->
      <select id="tts-rate-select" onchange="eduzoneNeuralTTS.setRate(this.value)" class="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-gray-50 text-gray-700 outline-none cursor-pointer">
        <option value="0.8">0.8x (Lambat)</option>
        <option value="1.0" selected>1.0x (Normal)</option>
        <option value="1.2">1.2x (Cepat)</option>
      </select>
    </div>
  </div>

  <!-- Area Konten Pembelajaran yang Disorot Otomatis -->
  <article id="tts-content-area" class="prose max-w-none text-gray-700 leading-relaxed">
    <h2 class="text-xl font-extrabold text-indigo-900 mb-2 tts-sentence">
      Mengenal Ekosistem dan Rantai Makanan
    </h2>
    <p class="mb-3 tts-sentence">
      Ekosistem adalah hubungan timbal balik yang tidak terpisahkan antara makhluk hidup dengan lingkungan sekitarnya.
    </p>
    <p class="mb-3 tts-sentence">
      Di dalam ekosistem terdapat produsen seperti tumbuhan hijau yang menghasilkan makanan sendiri melalui proses fotosintesis.
    </p>
    <p class="tts-sentence">
      Konsumen seperti kelinci dan rusa memakan tumbuhan, kemudian karnivora memangsa hewan herbivora untuk menjaga keseimbangan alam.
    </p>
  </article>
</div>

<style>
  /* Efek Sorotan Teks EduZone */
  .tts-highlight {
    background-color: #fef08a !important;
    color: #1e1b4b !important;
    border-radius: 6px;
    padding: 4px 8px;
    box-shadow: 0 0 0 2px #fde047;
    transition: all 0.2s ease-in-out;
  }
</style>

<script>
  // Controller Modular Neural AI TTS EduZone (Tanpa Suara Robot)
  const eduzoneNeuralTTS = (function () {
    let currentSentenceIndex = 0;
    let sentences = [];
    let rate = 1.0;
    let voiceName = 'Kore';
    let isPaused = false;
    let isPlaying = false;
    let currentAudio = null;
    let abortController = null;
    const audioCache = new Map();

    function initSentences() {
      const container = document.getElementById('tts-content-area');
      if (!container) return;
      sentences = Array.from(container.querySelectorAll('.tts-sentence'));
    }

    function clearHighlights() {
      sentences.forEach((el) => el.classList.remove('tts-highlight'));
    }

    function updateStatus(text) {
      const el = document.getElementById('tts-status');
      if (el) el.textContent = text;
    }

    function setButtonsState(state) {
      const btnPlay = document.getElementById('tts-btn-play');
      const btnPause = document.getElementById('tts-btn-pause');
      if (!btnPlay || !btnPause) return;
      if (state === 'playing') {
        btnPlay.classList.add('hidden');
        btnPause.classList.remove('hidden');
      } else {
        btnPlay.classList.remove('hidden');
        btnPause.classList.add('hidden');
      }
    }

    async function fetchStudioAudio(text, signal) {
      const cacheKey = voiceName + '::' + text;
      if (audioCache.has(cacheKey)) {
        return audioCache.get(cacheKey);
      }
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          text,
          voiceName,
          styleKey: 'studio_narrator',
          language: 'id-ID',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menghasilkan suara AI.');
      }
      const audioSrc = 'data:' + (data.mimeType || 'audio/wav') + ';base64,' + data.audioBase64;
      audioCache.set(cacheKey, audioSrc);
      return audioSrc;
    }

    async function speakCurrentSentence() {
      if (currentSentenceIndex >= sentences.length) {
        stop();
        updateStatus('Selesai membacakan materi.');
        return;
      }

      clearHighlights();
      const currentEl = sentences[currentSentenceIndex];
      currentEl.classList.add('tts-highlight');
      currentEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      const textToRead = currentEl.innerText.trim();
      updateStatus('Menyiapkan suara studio AI (' + (currentSentenceIndex + 1) + '/' + sentences.length + ')...');

      if (abortController) abortController.abort();
      abortController = new AbortController();

      try {
        const audioSrc = await fetchStudioAudio(textToRead, abortController.signal);
        if (!isPlaying || isPaused) return;

        // Pre-fetch kalimat berikutnya agar transisi mulus
        if (currentSentenceIndex + 1 < sentences.length) {
          const nextText = sentences[currentSentenceIndex + 1].innerText.trim();
          fetchStudioAudio(nextText).catch(() => {});
        }

        const audio = new Audio(audioSrc);
        audio.playbackRate = rate;
        audio.preservesPitch = true;
        currentAudio = audio;

        audio.onended = function () {
          if (!isPlaying || isPaused) return;
          currentSentenceIndex++;
          speakCurrentSentence();
        };

        audio.onerror = function () {
          updateStatus('Gagal memutar file audio.');
          stop();
        };

        updateStatus('Membacakan bagian ' + (currentSentenceIndex + 1) + ' dari ' + sentences.length + '...');
        await audio.play();
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        updateStatus('Error TTS: ' + (err.message || 'Gagal memproses audio'));
        stop(false);
      }
    }

    function stop(resetStatus = true) {
      if (abortController) {
        abortController.abort();
        abortController = null;
      }
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
      }
      isPlaying = false;
      isPaused = false;
      currentSentenceIndex = 0;
      clearHighlights();
      setButtonsState('stopped');
      if (resetStatus) updateStatus('Audio dihentikan.');
    }

    return {
      play: function () {
        if (isPaused && currentAudio) {
          currentAudio.playbackRate = rate;
          currentAudio.play();
          isPaused = false;
          isPlaying = true;
          setButtonsState('playing');
          updateStatus('Melanjutkan pembacaan...');
          return;
        }
        stop(false);
        initSentences();
        if (sentences.length === 0) return;
        currentSentenceIndex = 0;
        isPlaying = true;
        isPaused = false;
        setButtonsState('playing');
        speakCurrentSentence();
      },
      pause: function () {
        if (isPlaying && !isPaused && currentAudio) {
          currentAudio.pause();
          isPaused = true;
          setButtonsState('paused');
          updateStatus('Audio dijeda.');
        }
      },
      stop: function () {
        stop(true);
      },
      setRate: function (newRate) {
        rate = parseFloat(newRate) || 1.0;
        if (currentAudio) {
          currentAudio.playbackRate = rate;
          currentAudio.preservesPitch = true;
        }
      },
      setVoice: function (newVoice) {
        voiceName = newVoice || 'Kore';
        if (isPlaying) {
          const idx = currentSentenceIndex;
          stop(false);
          currentSentenceIndex = idx;
          isPlaying = true;
          setButtonsState('playing');
          speakCurrentSentence();
        }
      },
    };
  })();

  window.addEventListener('beforeunload', () => eduzoneNeuralTTS.stop());
</script>

<!-- ========================================================
     CONTOH BACKEND EXPRESS (/api/tts) DENGAN GEMINI NEURAL TTS
     ========================================================
import { GoogleGenAI } from '@google/genai';

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

app.post('/api/tts', async (req, res) => {
  const { text, voiceName = 'Kore' } = req.body;
  const response = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [{
      role: 'user',
      parts: [{
        text,
        speechMetadata: {
          style: 'Warm, studio-quality Indonesian narrator with natural breathing pauses and expressive human prosody.',
        },
      }],
    }],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    },
  });
  const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  res.json({ audioBase64, mimeType: 'audio/wav' });
});
======================================================== -->`;
}
