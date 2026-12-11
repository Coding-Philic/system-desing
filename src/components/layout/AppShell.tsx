import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { getLanguageMeta } from '@/i18n/languages';
import { usePreferencesStore } from '@/store/preferencesStore';
import { LanguageModal } from '../common/LanguageModal';
import { SearchModal } from '../common/SearchModal';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppShell({
  searchOpen,
  setSearchOpen,
}: {
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/' || pathname === '' || pathname.startsWith('/studio');

  const theme = usePreferencesStore((s) => s.theme);
  const locale = usePreferencesStore((s) => s.locale);
  const sidebarCollapsed = usePreferencesStore((s) => s.sidebarCollapsed);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const meta = getLanguageMeta(locale);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }, [locale]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setSearchOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-txtPrimary">
      <TopBar
        onOpenMobileMenu={() => setMobileOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenLanguage={() => setLangOpen(true)}
      />

      <div className="flex flex-1">
        {!isHome && !sidebarCollapsed && (
          <div className="hidden h-[calc(100vh-3.5rem)] w-[280px] shrink-0 sticky top-14 lg:block">
            <Sidebar />
          </div>
        )}

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && !isHome && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-borderSubtle px-4 py-3">
              <span className="font-semibold text-txtPrimary">Curriculum</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-txtSecondary hover:bg-elevated"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <LanguageModal open={langOpen} onClose={() => setLangOpen(false)} />
    </div>
  );
}
