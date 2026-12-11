import { Check, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/i18n/languages';
import { usePreferencesStore } from '@/store/preferencesStore';

export function LanguageModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const locale = usePreferencesStore((s) => s.locale);
  const setLocale = usePreferencesStore((s) => s.setLocale);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-borderStrong bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-borderSubtle px-5 py-3.5">
          <div>
            <h3 className="font-sans text-base font-bold text-txtPrimary">
              Select Language (21 Languages)
            </h3>
            <p className="text-xs text-txtSecondary">
              UI navigation & RTL layout adapt instantly; technical diagram terms fall back cleanly where needed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close language modal"
            className="rounded-lg p-1.5 text-txtSecondary hover:bg-elevated hover:text-txtPrimary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid max-h-[70vh] grid-cols-1 gap-2 overflow-y-auto p-4 sm:grid-cols-3">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = lang.code === locale;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLocale(lang.code);
                  onClose();
                }}
                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-start transition ${
                  active
                    ? 'border-accent bg-accent/10'
                    : 'border-borderSubtle bg-elevated/50 hover:border-borderStrong hover:bg-elevated'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-txtPrimary">{lang.nativeName}</div>
                  <div className="text-[11px] text-txtSecondary">
                    {lang.name} • {lang.dir.toUpperCase()}
                  </div>
                </div>
                {active && <Check className="h-4 w-4 text-accent" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
