import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getAdjacentLessons, getModuleById } from '@/content/registry';
import { tUi } from '@/i18n/languages';
import { usePreferencesStore } from '@/store/preferencesStore';

export function LessonFooterNav({ slug }: { slug: string }) {
  const locale = usePreferencesStore((s) => s.locale);
  const { prev, next } = getAdjacentLessons(slug);

  return (
    <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
      {prev ? (
        <Link
          to={`/${prev.slug}/1`}
          data-testid="prev-lesson"
          className="group flex items-center gap-3 rounded-xl border border-borderSubtle bg-surface p-4 transition hover:border-borderStrong hover:bg-elevated"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-txtSecondary transition group-hover:-translate-x-0.5 group-hover:text-txtPrimary" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium uppercase tracking-wider text-txtSecondary">
              {tUi(locale, 'previousLesson')} • {getModuleById(prev.moduleId).name}
            </div>
            <div className="truncate font-semibold text-txtPrimary">{prev.title}</div>
          </div>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          to={`/${next.slug}/1`}
          data-testid="next-lesson"
          className="group flex items-center justify-between gap-3 rounded-xl border border-borderSubtle bg-surface p-4 text-right transition hover:border-borderStrong hover:bg-elevated"
        >
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium uppercase tracking-wider text-txtSecondary">
              {tUi(locale, 'nextLesson')} • {getModuleById(next.moduleId).name}
            </div>
            <div className="truncate font-semibold text-txtPrimary">{next.title}</div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-txtSecondary transition group-hover:translate-x-0.5 group-hover:text-txtPrimary" />
        </Link>
      ) : (
        <div />
      )}
    </div>
  );
}
