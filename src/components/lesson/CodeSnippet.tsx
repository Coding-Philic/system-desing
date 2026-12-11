import { Check, Copy } from 'lucide-react';
import { Highlight, themes } from 'prism-react-renderer';
import { useState } from 'react';
import { usePreferencesStore } from '@/store/preferencesStore';
import type { CodeSnippetSpec } from '@/types/scene';

export function CodeSnippet({ snippet }: { snippet: CodeSnippetSpec }) {
  const [copied, setCopied] = useState(false);
  const theme = usePreferencesStore((s) => s.theme);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS test contexts
    }
  };

  return (
    <div
      dir="ltr"
      className="overflow-hidden rounded-xl border border-borderSubtle bg-[var(--code-bg)]"
    >
      <div className="flex items-center justify-between border-b border-borderSubtle/70 px-3.5 py-2 text-xs text-slate-400">
        <span className="font-mono font-medium">
          {snippet.title ?? snippet.language.toUpperCase()}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-slate-300 transition hover:bg-white/10"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <Highlight
        theme={theme === 'dark' ? themes.nightOwl : themes.vsDark}
        code={snippet.code.trim()}
        language={snippet.language}
      >
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${className} overflow-x-auto p-3.5 font-mono text-[12.5px] leading-relaxed`}
            style={{ ...style, background: 'transparent', margin: 0 }}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
