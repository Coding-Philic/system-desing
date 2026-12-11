import { Globe, Layers, LockOpen, Menu, Moon, PanelLeft, Search, Sparkles, Sun } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getLessonBySlug, getModuleById } from '@/content/registry';
import { getLanguageMeta, tUi } from '@/i18n/languages';
import { useEntitlementStore } from '@/store/entitlementStore';
import { usePreferencesStore } from '@/store/preferencesStore';

interface TopBarProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenLanguage: () => void;
}

export function TopBar({ onOpenMobileMenu, onOpenSearch, onOpenLanguage }: TopBarProps) {
  const { pathname } = useLocation();
  const slug = pathname.split('/')[1];
  const currentLesson = getLessonBySlug(slug);
  const currentModule = currentLesson ? getModuleById(currentLesson.moduleId) : null;

  const theme = usePreferencesStore((s) => s.theme);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const locale = usePreferencesStore((s) => s.locale);
  const toggleSidebar = usePreferencesStore((s) => s.toggleSidebar);
  const openAccessMode = useEntitlementStore((s) => s.openAccessMode);
  const setOpenAccessMode = useEntitlementStore((s) => s.setOpenAccessMode);

  const langMeta = getLanguageMeta(locale);
  const isStudio = pathname.startsWith('/studio');

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-borderSubtle bg-surface/95 px-3 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        {currentLesson && (
          <>
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open curriculum menu"
              className="rounded-lg border border-borderSubtle p-1.5 text-txtSecondary hover:bg-elevated hover:text-txtPrimary lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              className="hidden rounded-lg border border-borderSubtle p-1.5 text-txtSecondary hover:bg-elevated hover:text-txtPrimary lg:inline-flex"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          </>
        )}

        <Link to="/" className="flex items-center gap-2 font-sans font-bold text-txtPrimary">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-white shadow-sm">
            <Layers className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">{tUi(locale, 'appTitle')}</span>
        </Link>

        <nav className="ml-1 flex items-center gap-1 rounded-xl border border-borderSubtle bg-base/60 p-0.5 text-xs">
          <Link
            to="/how-a-request-travels/1"
            className={`rounded-lg px-2.5 py-1 font-medium transition ${
              currentLesson
                ? 'bg-surface text-txtPrimary shadow-sm'
                : 'text-txtSecondary hover:text-txtPrimary'
            }`}
          >
            Lessons
          </Link>
          <Link
            to="/studio"
            data-testid="nav-studio"
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
              isStudio
                ? 'bg-accent text-white shadow-sm'
                : 'text-accent hover:bg-accent/10'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>Studio + AI</span>
          </Link>
        </nav>

        {currentLesson && currentModule && (
          <div className="hidden min-w-0 items-center gap-1.5 text-xs text-txtSecondary md:flex">
            <span>/</span>
            <span>{currentModule.name}</span>
            <span>/</span>
            <span className="truncate font-medium text-txtPrimary">{currentLesson.title}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          data-testid="search-trigger"
          className="inline-flex items-center gap-2 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1.5 text-xs text-txtSecondary transition hover:border-borderStrong hover:text-txtPrimary"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Search</span>
          <kbd className="hidden rounded border border-borderSubtle bg-surface px-1 py-0.5 font-mono text-[10px] sm:inline">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => setOpenAccessMode(!openAccessMode)}
          title="Toggle between Open Access (all 40 lessons unlocked) and Free+Pro Preview Gate"
          className="hidden items-center gap-1 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1.5 text-xs font-medium text-txtSecondary transition hover:border-borderStrong hover:text-txtPrimary sm:inline-flex"
        >
          <LockOpen className="h-3.5 w-3.5 text-emerald-400" />
          <span>{openAccessMode ? tUi(locale, 'openAccessOn') : tUi(locale, 'proGateMode')}</span>
        </button>

        <button
          type="button"
          onClick={onOpenLanguage}
          data-testid="language-trigger"
          className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-elevated px-2.5 py-1.5 text-xs font-medium text-txtPrimary transition hover:border-borderStrong"
        >
          <Globe className="h-3.5 w-3.5 text-txtSecondary" />
          <span>{langMeta.code.toUpperCase()}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          data-testid="theme-toggle"
          aria-label="Toggle dark or light theme"
          className="rounded-lg border border-borderSubtle bg-elevated p-1.5 text-txtSecondary transition hover:border-borderStrong hover:text-txtPrimary"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
