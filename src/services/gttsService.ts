import type { LessonStepSpec } from '@/types/scene';

export interface SpeakOptions {
  text: string;
  lang?: string;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

const audioUrlCache = new Map<string, string>();
let activeSessionId = 0;
let activeAbort: AbortController | null = null;
let activeAudio: HTMLAudioElement | null = null;

function cleanForSpeech(raw: string): string {
  return raw
    .replace(/`/g, '')
    .replace(/\s*(?:→|->|↔|<->|=>)\s*/g, ' to ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildStepSpeechText(stepSpec: LessonStepSpec): string {
  const parts: string[] = [];
  parts.push(`Step ${stepSpec.step}: ${cleanForSpeech(stepSpec.title)}.`);

  for (const p of stepSpec.paragraphs) {
    const cleaned = cleanForSpeech(p);
    if (cleaned) parts.push(cleaned);
  }

  if (stepSpec.bullets && stepSpec.bullets.length > 0) {
    const cleanedBullets = stepSpec.bullets
      .map((b) => cleanForSpeech(b))
      .filter(Boolean);
    if (cleanedBullets.length > 0) {
      parts.push(`Key points: ${cleanedBullets.join('. ')}.`);
    }
  }

  if (stepSpec.callout) {
    const title = cleanForSpeech(stepSpec.callout.title);
    const body = cleanForSpeech(stepSpec.callout.body);
    if (title || body) {
      parts.push(`${title ? `${title}: ` : ''}${body}`);
    }
  }

  return parts.join(' ').trim();
}

export function stopSpeaking(): void {
  activeSessionId += 1;

  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }

  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.onplay = null;
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore media cleanup errors in test/headless environments
    }
    activeAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

function speakWithBrowserFallback(
  sessionId: number,
  text: string,
  lang: string,
  rate: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (reason: string) => void,
): boolean {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    if (sessionId === activeSessionId) {
      onError?.('Voice synthesis is unavailable in this environment.');
    }
    return false;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = Math.min(2, Math.max(0.5, rate));
    utterance.onstart = () => {
      if (sessionId === activeSessionId) onStart?.();
    };
    utterance.onend = () => {
      if (sessionId === activeSessionId) onEnd?.();
    };
    utterance.onerror = () => {
      if (sessionId === activeSessionId) onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
    if (sessionId === activeSessionId) onStart?.();
    return true;
  } catch {
    if (sessionId === activeSessionId) {
      onError?.('Unable to start browser speech synthesis.');
    }
    return false;
  }
}

function resolveTtsLang(text: string, preferredLang = 'en'): string {
  // Curriculum step copy is written in English unless localized text is present
  const hasNonLatin = /[^\u0000-\u024F\u2000-\u206F]/.test(text);
  return hasNonLatin ? preferredLang : 'en';
}

export async function speakStepText({
  text,
  lang = 'en',
  rate = 1,
  onStart,
  onEnd,
  onError,
}: SpeakOptions): Promise<'gtts' | 'fallback' | 'stopped' | 'unavailable'> {
  stopSpeaking();
  const sessionId = activeSessionId;
  const cleaned = cleanForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return 'unavailable';
  }

  const ttsLang = resolveTtsLang(cleaned, lang);
  const clampedRate = Math.min(2, Math.max(0.5, rate));
  const cacheKey = `${ttsLang}::${cleaned}`;

  const controller = new AbortController();
  activeAbort = controller;

  let objectUrl = audioUrlCache.get(cacheKey);

  if (!objectUrl) {
    try {
      const response = await fetch('/api/gtts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned, lang: ttsLang }),
        signal: controller.signal,
      });

      if (sessionId !== activeSessionId) return 'stopped';

      if (response.ok && typeof URL.createObjectURL === 'function') {
        const blob = await response.blob();
        if (sessionId !== activeSessionId) return 'stopped';
        if (blob && blob.size > 0) {
          objectUrl = URL.createObjectURL(blob);
          audioUrlCache.set(cacheKey, objectUrl);
        }
      }
    } catch (err) {
      if (controller.signal.aborted || sessionId !== activeSessionId) {
        return 'stopped';
      }
      void err;
    }
  }

  if (sessionId !== activeSessionId) return 'stopped';

  if (objectUrl && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(objectUrl);
      audio.playbackRate = clampedRate;
      activeAudio = audio;

      audio.onended = () => {
        if (activeAudio === audio) activeAudio = null;
        if (sessionId === activeSessionId) onEnd?.();
      };

      audio.onerror = () => {
        if (activeAudio === audio) activeAudio = null;
        if (sessionId === activeSessionId) {
          const ok = speakWithBrowserFallback(
            sessionId,
            cleaned,
            ttsLang,
            clampedRate,
            onStart,
            onEnd,
            onError,
          );
          if (!ok) onEnd?.();
        }
      };

      await audio.play();
      if (sessionId !== activeSessionId) {
        audio.pause();
        return 'stopped';
      }
      onStart?.();
      return 'gtts';
    } catch {
      activeAudio = null;
      if (sessionId !== activeSessionId) return 'stopped';
    }
  }

  const startedFallback = speakWithBrowserFallback(
    sessionId,
    cleaned,
    ttsLang,
    clampedRate,
    onStart,
    onEnd,
    onError,
  );
  return startedFallback ? 'fallback' : 'unavailable';
}
