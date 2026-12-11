import { Check, ChevronDown, ChevronRight, Lock, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ALL_LESSONS, MODULES } from '@/content/registry';
import { tUi } from '@/i18n/languages';
import { useEntitlementStore } from '@/store/entitlementStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useProgressStore } from '@/store/progressStore';

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const { pathname } = useLocation();
  const activeSlug = pathname.split('/')[1] ?? '';
  const locale = usePreferencesStore((s) => s.locale);
  const completedLessons = useProgressStore((s) => s.completedLessons);
  const openAccessMode = useEntitlementStore((s) => s.openAccessMode);
  const proUnlocked = useEntitlementStore((s) => s.proUnlocked);

  const [filter, setFilter] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const m of MODULES) {
      initial[m.id] =
        m.id === 'foundations' || m.lessons.some((l) => l.slug === activeSlug);
    }
    return initial;
  });

  const completedCount = ALL_LESSONS.filter((l) => completedLessons[l.slug]).length;
  const totalPct = Math.round((completedCount / ALL_LESSONS.length) * 100);
  const q = filter.trim().toLowerCase();

  return (
    <aside className="flex h-full w-full flex-col border-e border-borderSubtle bg-surface">
      {/* Progress & Filter Header */}
      <div className="space-y-3 border-b border-borderSubtle p-3.5">
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-txtPrimary">{tUi(locale, 'progress')}</span>
            <span className="font-mono text-txtSecondary">
              {completedCount}/{ALL_LESSONS.length} ({totalPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-elevated">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${totalPct}%` }}
            />
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-txtMuted" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter lessons..."
            className="w-full rounded-lg border border-borderSubtle bg-elevated py-1.5 pe-2.5 ps-8 text-xs text-txtPrimary placeholder:text-txtMuted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* Scrollable Modules */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto p-2.5" aria-label="Course curriculum">
        {MODULES.map((mod) => {
          const matchingLessons = q
            ? mod.lessons.filter(
                (l) =>
                  l.title.toLowerCase().includes(q) ||
                  l.tags.some((t) => t.includes(q)),
              )
            : mod.lessons;

          if (q && matchingLessons.length === 0) return null;

          const isOpen = q ? true : Boolean(expanded[mod.id]);
          const modDone = mod.lessons.filter((l) => completedLessons[l.slug]).length;

          return (
            <div key={mod.id} className="rounded-lg">
              <button
                type="button"
                onClick={() => setExpanded((prev) => ({ ...prev, [mod.id]: !isOpen }))}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-start text-xs font-semibold text-txtPrimary transition hover:bg-elevated"
              >
                <span className="flex items-center gap-2 truncate">
                  <span>{mod.icon}</span>
                  <span className="truncate">{mod.name}</span>
                </span>
                <span className="flex items-center gap-1.5 text-[11px] font-mono text-txtSecondary">
                  <span>
                    {modDone}/{mod.lessons.length}
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="mt-0.5 space-y-0.5 ps-2">
                  {matchingLessons.map((lesson) => {
                    const isActive = lesson.slug === activeSlug;
                    const isDone = Boolean(completedLessons[lesson.slug]);
                    const isLocked =
                      !openAccessMode && !proUnlocked && lesson.tier === 'pro';

                    return (
                      <Link
                        key={lesson.slug}
                        to={`/${lesson.slug}/1`}
                        data-testid={`lesson-link-${lesson.slug}`}
                        onClick={onNavigate}
                        className={`flex items-center justify-between gap-2 rounded-lg border-s-2 px-2.5 py-1.5 text-xs transition ${
                          isActive
                            ? 'bg-elevated font-semibold text-txtPrimary'
                            : 'border-transparent text-txtSecondary hover:bg-elevated/60 hover:text-txtPrimary'
                        }`}
                        style={{
                          borderInlineStartColor: isActive ? mod.accentHex : 'transparent',
                        }}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="font-mono text-[10px] text-txtMuted">
                            {String(lesson.number).padStart(2, '0')}
                          </span>
                          <span className="truncate">{lesson.title}</span>
                        </span>
                        <span className="shrink-0">
                          {isDone ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : isLocked ? (
                            <Lock className="h-3 w-3 text-txtMuted" />
                          ) : lesson.tier === 'free' ? (
                            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-indigo-400">
                              Free
                            </span>
                          ) : null}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
