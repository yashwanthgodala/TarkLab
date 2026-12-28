import { Compass, Flame, NotebookPen, Snowflake, Terminal, Zap } from 'lucide-react';

export default function Navbar({
  xp = 0,
  streak = 0,
  streakFreezes = 1,
  completedCount = 0,
  totalLessons = 3,
  onOpenNotes,
  onOpenRoadmap,
}) {
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <header className="sticky top-0 z-10 shrink-0 border-b border-border-subtle bg-surface-elevated">
      <div className="flex h-12 items-center justify-between gap-2 px-4">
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

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300"
            title="Earn +50 XP per lesson with zero hints used"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono tabular-nums">{xp}</span>
            <span className="hidden sm:inline">XP</span>
          </div>

          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted"
            title={`Daily streak (${streakFreezes} Streak Freeze available)`}
          >
            <Flame className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span className="font-mono tabular-nums text-ink">{streak}</span>
            <span className="hidden sm:inline">
              {streak === 1 ? 'day' : 'day streak'}
            </span>
            {streakFreezes > 0 && (
              <span
                className="ml-0.5 inline-flex items-center gap-0.5 border-l border-border-subtle pl-1.5 font-mono text-[10px] text-sky-300"
                title={`${streakFreezes} Streak Freeze protects your streak if you miss 1 day`}
              >
                <Snowflake className="h-2.5 w-2.5" aria-hidden="true" />
                {streakFreezes}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenRoadmap}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-slate-500 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            title="View Levels 1–3 Roadmap"
          >
            <Compass className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span className="hidden sm:inline">Roadmap</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotes}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-slate-500 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            title={`Open Running Notes (${completedCount}/${totalLessons} unlocked)`}
          >
            <NotebookPen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">Running Notes</span>
            <span className="rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] leading-none text-ink-muted tabular-nums">
              {completedCount}/{totalLessons}
            </span>
          </button>
        </div>
      </div>

      {/* Thin top mastery progress bar */}
      <div
        className="h-[3px] w-full bg-canvas"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Level 1 progress: ${completedCount} of ${totalLessons} lessons completed`}
        title={`Level 1 progress: ${completedCount}/${totalLessons} lessons (${progressPercent}%)`}
      >
        <div
          className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-[width] duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </header>
  );
}
