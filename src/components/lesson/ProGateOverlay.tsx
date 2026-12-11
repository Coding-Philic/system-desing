import { Lock, Sparkles } from 'lucide-react';
import { useEntitlementStore } from '@/store/entitlementStore';
import type { LessonMeta } from '@/types/curriculum';

export function ProGateOverlay({ lesson }: { lesson: LessonMeta }) {
  const unlockProDemo = useEntitlementStore((s) => s.unlockProDemo);
  const setOpenAccessMode = useEntitlementStore((s) => s.setOpenAccessMode);

  return (
    <div className="rounded-xl border border-indigo-500/40 bg-surface p-6 text-center shadow-lg">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-400">
        <Lock className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-bold text-txtPrimary">
        Pro Lesson Preview ({lesson.title})
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-txtSecondary">
        Steps 1–2 are unlocked as a preview. Unlock all 40 animated lessons across 9 modules
        or switch back to Open Access mode for your local clone.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={unlockProDemo}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Sparkles className="h-4 w-4" />
          Unlock Full Course (Demo)
        </button>
        <button
          type="button"
          onClick={() => setOpenAccessMode(true)}
          className="rounded-lg border border-borderStrong bg-elevated px-4 py-2 text-sm font-medium text-txtPrimary hover:border-accent"
        >
          Switch to Open Access Mode
        </button>
      </div>
    </div>
  );
}
