import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn } from 'node:child_process';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';

const gttsCache = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 64;

const PYTHON_GTTS_SCRIPT = [
  'import json, sys',
  'from gtts import gTTS',
  'payload = json.load(sys.stdin)',
  'tts = gTTS(text=payload["text"], lang=payload.get("lang", "en"))',
  'tts.write_to_fp(sys.stdout.buffer)',
].join('\n');

function synthesizeWithPythonGtts(text: string, lang: string): Promise<Buffer> {
  const cacheKey = `${lang}::${text}`;
  const cached = gttsCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const child = spawn('python3', ['-c', PYTHON_GTTS_SCRIPT], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];

    child.stdout.on('data', (chunk: Buffer) => stdoutChunks.push(chunk));
    child.stderr.on('data', (chunk: Buffer) => stderrChunks.push(chunk));
    child.on('error', (err) => reject(err));

    child.on('close', (code) => {
      if (code === 0 && stdoutChunks.length > 0) {
        const audio = Buffer.concat(stdoutChunks);
        if (gttsCache.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = gttsCache.keys().next().value;
          if (oldestKey) gttsCache.delete(oldestKey);
        }
        gttsCache.set(cacheKey, audio);
        resolve(audio);
      } else {
        const errText = Buffer.concat(stderrChunks).toString('utf8').trim();
        reject(new Error(errText || `python3 gTTS exited with code ${code}`));
      }
    });

    child.stdin.write(JSON.stringify({ text, lang }));
    child.stdin.end();
  });
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function attachGttsMiddleware(middlewares: {
  use: (
    route: string,
    handler: (req: IncomingMessage, res: ServerResponse) => void,
  ) => void;
}) {
  middlewares.use('/api/gtts', async (req, res) => {
    try {
      let text = '';
      let lang = 'en';

      if (req.method === 'POST') {
        const body = await readJsonBody(req);
        text = typeof body.text === 'string' ? body.text : '';
        lang = typeof body.lang === 'string' ? body.lang : 'en';
      } else if (req.method === 'GET' && req.url) {
        const url = new URL(req.url, 'http://localhost');
        text = url.searchParams.get('text') ?? '';
        lang = url.searchParams.get('lang') ?? 'en';
      } else {
        res.statusCode = 405;
        res.end('Method Not Allowed');
        return;
      }

      const cleanedText = text.trim().slice(0, 5000);
      const safeLang = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(lang.trim())
        ? lang.trim()
        : 'en';

      if (!cleanedText) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Missing text parameter' }));
        return;
      }

      const audioBuffer = await synthesizeWithPythonGtts(cleanedText, safeLang);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(audioBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.end(audioBuffer);
    } catch (err) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'gTTS synthesis failed',
        }),
      );
    }
  });
}

function gttsPlugin(): Plugin {
  return {
    name: 'vite-plugin-gtts',
    configureServer(server) {
      attachGttsMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachGttsMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), gttsPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-utils': ['zustand', 'fuse.js', 'lucide-react', 'prism-react-renderer'],
        },
      },
    },
  },
});
