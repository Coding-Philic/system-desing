import {
  AlertTriangle,
  Info,
  Lightbulb,
  Loader2,
  Scale,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
  buildStepSpeechText,
  speakStepText,
  stopSpeaking,
} from '@/services/gttsService';
import { usePlayerStore } from '@/store/playerStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import type { LessonStepSpec } from '@/types/scene';
import { CodeSnippet } from './CodeSnippet';

interface NarrativePanelProps {
  stepSpec: LessonStepSpec;
  accentColor: string;
}

export function NarrativePanel({ stepSpec, accentColor }: NarrativePanelProps) {
  const [voiceState, setVoiceState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const locale = usePreferencesStore((s) => s.locale);
  const speed = usePlayerStore((s) => s.speed);

  useEffect(() => {
    setVoiceState('idle');
    stopSpeaking();
    return () => {
      stopSpeaking();
    };
  }, [stepSpec.step, stepSpec.title]);

  const handleToggleVoice = () => {
    if (voiceState !== 'idle') {
      stopSpeaking();
      setVoiceState('idle');
      return;
    }

    const spokenText = buildStepSpeechText(stepSpec);
    setVoiceState('loading');
    void speakStepText({
      text: spokenText,
      lang: locale,
      rate: speed,
      onStart: () => setVoiceState('playing'),
      onEnd: () => setVoiceState('idle'),
      onError: () => setVoiceState('idle'),
    });
  };
  const calloutIcon = () => {
    switch (stepSpec.callout?.type) {
      case 'warning':
        return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />;
      case 'tradeoff':
        return <Scale className="h-4 w-4 shrink-0 text-sky-400" />;
      case 'tip':
        return <Lightbulb className="h-4 w-4 shrink-0 text-emerald-400" />;
      default:
        return <Info className="h-4 w-4 shrink-0 text-indigo-400" />;
    }
  };

  const calloutStyle = () => {
    switch (stepSpec.callout?.type) {
      case 'warning':
        return 'border-amber-500/35 bg-amber-500/10';
      case 'tradeoff':
        return 'border-sky-500/35 bg-sky-500/10';
      case 'tip':
        return 'border-emerald-500/35 bg-emerald-500/10';
      default:
        return 'border-indigo-500/35 bg-indigo-500/10';
    }
  };

  return (
    <motion.div
      key={stepSpec.step}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-4 rounded-xl border border-borderSubtle bg-surface p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div
            className="mb-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
            style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
          >
            Step {stepSpec.step}
          </div>
          <h2 className="font-sans text-lg font-bold tracking-tight text-txtPrimary sm:text-xl">
            {stepSpec.title}
          </h2>
        </div>

        <button
          type="button"
          data-testid="step-voice-btn"
          onClick={handleToggleVoice}
          aria-pressed={voiceState !== 'idle'}
          aria-label={
            voiceState === 'playing'
              ? 'Stop voice narration'
              : voiceState === 'loading'
                ? 'Loading voice narration'
                : 'Listen to this step'
          }
          title={
            voiceState === 'playing'
              ? 'Stop listening'
              : 'Listen to this step (gTTS)'
          }
          style={
            voiceState !== 'idle'
              ? {
                  borderColor: accentColor,
                  backgroundColor: `${accentColor}18`,
                  color: accentColor,
                }
              : undefined
          }
          className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
            voiceState === 'idle'
              ? 'border-borderSubtle bg-elevated text-txtSecondary hover:border-borderStrong hover:text-txtPrimary'
              : ''
          }`}
        >
          {voiceState === 'loading' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : voiceState === 'playing' ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
          <span>
            {voiceState === 'loading'
              ? 'Loading...'
              : voiceState === 'playing'
                ? 'Stop'
                : 'Listen'}
          </span>
        </button>
      </div>

      <div className="space-y-3 text-[15px] leading-relaxed text-txtSecondary">
        {stepSpec.paragraphs.map((p, idx) => (
          <p key={idx} className="text-txtPrimary/90">
            {p}
          </p>
        ))}
      </div>

      {stepSpec.bullets && stepSpec.bullets.length > 0 && (
        <ul className="space-y-2 rounded-lg bg-elevated/60 p-3.5 text-sm text-txtPrimary/90">
          {stepSpec.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}

      {stepSpec.callout && (
        <div className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${calloutStyle()}`}>
          {calloutIcon()}
          <div>
            <div className="font-semibold text-txtPrimary">{stepSpec.callout.title}</div>
            <p className="mt-0.5 text-txtSecondary">{stepSpec.callout.body}</p>
          </div>
        </div>
      )}

      {stepSpec.code && <CodeSnippet snippet={stepSpec.code} />}
    </motion.div>
  );
}
