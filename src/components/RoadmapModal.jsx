import { useEffect } from 'react';
import {
  CheckCircle2,
  Compass,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';

const PHASE_2_TOPICS = [
  { order: 9, title: 'Sliding Window' },
  { order: 10, title: 'Stacks & Queues' },
  { order: 11, title: 'Sets & Tuples' },
  { order: 12, title: 'Binary Search' },
  { order: 13, title: 'Recursion' },
  { order: 14, title: 'Linked Lists' },
  { order: 15, title: 'Sorting' },
];

const PHASE_3_TOPICS = [
  { order: 16, title: 'Trees' },
  { order: 17, title: 'Heaps' },
  { order: 18, title: 'Backtracking' },
  { order: 19, title: 'Graphs' },
  { order: 20, title: 'Greedy' },
  { order: 21, title: 'Dynamic Programming' },
  { order: 22, title: 'Interview Capstone' },
];

export default function RoadmapModal({
  isOpen,
  onClose,
  lessons,
  activeLessonId,
  completedLessons,
  onSelectLesson,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const phase1Percent =
    lessons.length > 0
      ? Math.round((completedLessons.length / lessons.length) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="TarkLab Track Roadmap"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-2xl shadow-black/60">
        {/* Header */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated px-4 sm:px-5">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Track Roadmap
            </h2>
            <span className="rounded-full border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted tabular-nums">
              {completedLessons.length}/22 mastered
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface hover:text-ink"
            aria-label="Close Roadmap"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Skill Tree Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="relative space-y-5">
            {/* Vertical Skill Tree Connector */}
            <div
              className="pointer-events-none absolute top-6 bottom-6 left-4 w-px bg-border-subtle"
              aria-hidden="true"
            />

            {/* Phase 1: Active */}
            <section className="relative pl-10">
              <div className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-sky-400/50 bg-sky-400/15">
                <span className="h-2 w-2 rounded-full bg-accent" />
              </div>

              <div className="rounded-lg border border-sky-400/30 bg-canvas p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                      Phase 1 · Active
                    </p>
                    <h3 className="text-sm font-semibold text-ink">
                      Python Foundations (Lessons 1–8)
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] font-medium text-emerald-300 tabular-nums">
                    {completedLessons.length}/{lessons.length} ({phase1Percent}%)
                  </span>
                </div>

                <div className="mb-3.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-[width] duration-500 ease-out"
                    style={{ width: `${phase1Percent}%` }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {lessons.map((item, idx) => {
                    const done = completedLessons.includes(item.id);
                    const active = item.id === activeLessonId;
                    const unlocked =
                      idx === 0 ||
                      completedLessons.includes(lessons[idx - 1].id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          if (!unlocked) return;
                          onSelectLesson(item.id);
                          onClose();
                        }}
                        className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'cursor-pointer border-sky-400/55 bg-sky-400/15 text-sky-100'
                            : done
                              ? 'cursor-pointer border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/60'
                              : unlocked
                                ? 'cursor-pointer border-border-subtle bg-surface text-ink hover:border-slate-500'
                                : 'cursor-not-allowed border-border-subtle/60 bg-surface/40 text-ink-subtle'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="font-mono text-[10px] opacity-75 tabular-nums">
                            {String(item.order).padStart(2, '0')}
                          </span>
                          <span className="truncate font-medium">
                            {item.title}
                          </span>
                        </span>

                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : !unlocked ? (
                          <Lock className="h-3 w-3 shrink-0 text-ink-subtle" />
                        ) : (
                          <Sparkles className="h-3 w-3 shrink-0 text-accent" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Phase 2: Coming Soon */}
            <section className="relative pl-10">
              <div className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-border-subtle bg-surface-elevated">
                <Lock className="h-2.5 w-2.5 text-ink-subtle" />
              </div>

              <div className="rounded-lg border border-dashed border-border-subtle bg-canvas/55 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
                      Phase 2 · Coming Soon
                    </p>
                    <h3 className="text-sm font-semibold text-ink-muted">
                      Core DSA Patterns (Lessons 9–15)
                    </h3>
                  </div>
                  <span className="rounded-full border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[10px] text-ink-subtle">
                    Locked
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PHASE_2_TOPICS.map((topic) => (
                    <span
                      key={topic.order}
                      className="inline-flex items-center gap-1.5 rounded border border-border-subtle/80 bg-surface/60 px-2.5 py-1 font-mono text-[11px] text-ink-subtle"
                    >
                      <span className="tabular-nums opacity-60">
                        {topic.order}.
                      </span>
                      {topic.title}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Phase 3: Coming Soon */}
            <section className="relative pl-10">
              <div className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-border-subtle bg-surface-elevated">
                <Lock className="h-2.5 w-2.5 text-ink-subtle" />
              </div>

              <div className="rounded-lg border border-dashed border-border-subtle bg-canvas/55 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
                      Phase 3 · Coming Soon
                    </p>
                    <h3 className="text-sm font-semibold text-ink-muted">
                      Interview Mastery (Lessons 16–22)
                    </h3>
                  </div>
                  <span className="rounded-full border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[10px] text-ink-subtle">
                    Locked
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PHASE_3_TOPICS.map((topic) => (
                    <span
                      key={topic.order}
                      className="inline-flex items-center gap-1.5 rounded border border-border-subtle/80 bg-surface/60 px-2.5 py-1 font-mono text-[11px] text-ink-subtle"
                    >
                      <span className="tabular-nums opacity-60">
                        {topic.order}.
                      </span>
                      {topic.title}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
