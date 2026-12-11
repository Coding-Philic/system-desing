import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-24 text-center">
      <div className="rounded-full bg-elevated px-3 py-1 font-mono text-xs text-txtSecondary">
        404 • Route Not Found
      </div>
      <h1 className="mt-4 font-sans text-2xl font-bold text-txtPrimary">
        Lesson Not Found
      </h1>
      <p className="mt-2 text-sm text-txtSecondary">
        Try jumping straight to our first lesson or inspect Distributed Unique IDs at Step 8.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-borderStrong bg-surface px-4 py-2 text-sm font-medium text-txtPrimary hover:bg-elevated"
        >
          <Home className="h-4 w-4" />
          Course Home
        </Link>
        <Link
          to="/unique-ids/8"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Open #/unique-ids/8 →
        </Link>
      </div>
    </div>
  );
}
