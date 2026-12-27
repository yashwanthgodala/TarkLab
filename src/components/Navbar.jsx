import { Flame, NotebookPen, Terminal } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated px-4">
      <div className="flex items-center gap-2.5">
        <div
          className="flex h-7 w-7 items-center justify-center rounded-md border border-sky-400/30 bg-sky-400/10 text-accent"
          aria-hidden="true"
        >
          <Terminal className="h-4 w-4" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-ink">
          TarkLab
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <div
          className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted"
          title="Placeholder streak counter"
        >
          <Flame className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          <span className="font-mono tabular-nums text-ink">0</span>
          <span>day streak</span>
        </div>

        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-slate-500 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          title="Running Notes panel (coming soon)"
          aria-disabled="true"
        >
          <NotebookPen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span>Running Notes</span>
        </button>
      </div>
    </header>
  );
}
