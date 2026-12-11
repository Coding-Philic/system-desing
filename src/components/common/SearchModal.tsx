import Fuse from 'fuse.js';
import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALL_LESSONS, getModuleById } from '@/content/registry';
import { tUi } from '@/i18n/languages';
import { usePreferencesStore } from '@/store/preferencesStore';

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const locale = usePreferencesStore((s) => s.locale);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const fuse = useMemo(
    () =>
      new Fuse(ALL_LESSONS, {
        keys: ['title', 'shortDesc', 'tags', 'slug'],
        threshold: 0.35,
      }),
    [],
  );

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return ALL_LESSONS.slice(0, 8);
    return fuse.search(trimmed).slice(0, 12).map((r) => r.item);
  }, [query, fuse]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-16 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-borderStrong bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-borderSubtle px-4 py-3">
          <Search className="h-4 w-4 text-txtMuted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && results[0]) {
                navigate(`/${results[0].slug}/1`);
                onClose();
              }
            }}
            placeholder={tUi(locale, 'searchPlaceholder')}
            className="flex-1 bg-transparent text-sm text-txtPrimary placeholder:text-txtMuted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-txtMuted hover:bg-elevated hover:text-txtPrimary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 divide-y divide-borderSubtle/60 overflow-y-auto">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-txtSecondary">
              No lessons matched &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((lesson) => {
              const mod = getModuleById(lesson.moduleId);
              return (
                <button
                  key={lesson.slug}
                  type="button"
                  onClick={() => {
                    navigate(`/${lesson.slug}/1`);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start transition hover:bg-elevated"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{mod.icon}</span>
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: mod.accentHex }}
                      >
                        {mod.name}
                      </span>
                      <span className="font-mono text-[10px] text-txtMuted">
                        #{lesson.number}
                      </span>
                    </div>
                    <div className="mt-0.5 font-semibold text-txtPrimary">{lesson.title}</div>
                    <div className="truncate text-xs text-txtSecondary">{lesson.shortDesc}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-txtMuted" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
