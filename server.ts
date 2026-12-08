import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { validateTtsRequestBody } from './src/utils/ttsVoices.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dedicated module-scope TTS client using v1beta (required for speechMetadata & speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; code?: number; message?: string } | undefined;
  const rawMessage = errObj?.message || 'Terjadi kesalahan saat memproses suara AI.';
  const status = typeof errObj?.status === 'number'
    ? errObj.status
    : typeof errObj?.code === 'number'
      ? errObj.code
      : 500;

  if (rawMessage.includes('API_KEY_INVALID') || status === 400 && rawMessage.toLowerCase().includes('api key')) {
    return {
      status: 400,
      message: 'API Key Gemini tidak valid. Periksa pengaturan kunci di panel Settings > Secrets.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || status === 403) {
    return {
      status: 403,
      message: 'Akses Gemini API ditolak (403). Periksa API Key Anda di panel Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message: 'Batas kuota Gemini TTS tercapai (429). Silakan tunggu sebentar atau periksa tier API Key di Settings > Secrets.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || status === 404) {
    return {
      status: 404,
      message: `Model suara (${TTS_MODEL}) tidak ditemukan atau belum tersedia untuk endpoint ini.`,
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

async function generateNaturalSpeechWithRetry(
  text: string,
  voiceName: string,
  styleInstruction: string,
  maxAttempts = 2,
) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ttsAi.models.generateContent({
        model: TTS_MODEL,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      });
      return response;
    } catch (err) {
      lastError = err;
      const errObj = err as { status?: number } | undefined;
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const isTransient = status >= 500 || status === 429;
      if (!isTransient || attempt >= maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: TTS_MODEL });
  });

  app.post('/api/tts', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY belum tersedia di server. Silakan atur kunci API di panel Settings > Secrets.',
      });
      return;
    }

    const validation = validateTtsRequestBody(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { text, voiceName, styleInstruction } = validation.data;

    try {
      const response = await generateNaturalSpeechWithRetry(
        text,
        voiceName,
        styleInstruction,
      );

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      const base64Audio = inlineData?.data;
      const mimeType = inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        res.status(502).json({
          error: 'Server suara AI tidak mengembalikan data audio. Silakan coba lagi.',
        });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType,
        voiceName,
        model: TTS_MODEL,
      });
    } catch (err) {
      console.error('Gemini TTS generation error:', err);
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`EduZone MPI Prompt server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
