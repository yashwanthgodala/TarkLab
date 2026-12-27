import { ArrowRight, BookOpen, BrainCircuit, Code2 } from 'lucide-react';

const STAGES = [
  {
    id: 'stage-1',
    label: 'Stage 1: Learn',
    description: 'Short, focused Python concepts with clear mental models.',
    icon: BookOpen,
    active: true,
  },
  {
    id: 'stage-2',
    label: 'Stage 2: Logic Trainer',
    description: 'Trace outputs and sharpen reasoning before writing code.',
    icon: BrainCircuit,
    active: false,
  },
  {
    id: 'stage-3',
    label: 'Stage 3: Code Challenge',
    description: 'Solve a hands-on problem directly inside the workspace.',
    icon: Code2,
    active: false,
  },
];

export default function LessonPanel() {
  return (
    <section
      aria-label="Lesson Area"
      className="flex flex-col border-b border-border-subtle bg-surface md:h-full md:w-[45%] md:min-w-[320px] md:overflow-y-auto md:border-r md:border-b-0 lg:w-[42%]"
    >
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated/60 px-4">
        <span className="font-mono text-xs font-medium uppercase tracking-wider text-ink-muted">
          Lesson Path
        </span>
        <span className="font-mono text-[11px] text-ink-subtle">
          Placeholder
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-6 p-5 sm:p-6">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 rounded border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 font-mono text-[11px] font-medium text-accent">
            Python Fundamentals
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Welcome to TarkLab
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            Lessons will load here on demand. Each lesson guides you through
            three fast stages:
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 font-mono text-xs text-ink">
          <span className="text-accent">Stage 1: Learn</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
          <span className="text-ink-muted">Stage 2: Logic Trainer</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
          <span className="text-ink-muted">Stage 3: Code Challenge</span>
        </div>

        <ol className="flex flex-col gap-3">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <li
                key={stage.id}
                className={`rounded-lg border p-4 transition-colors ${
                  stage.active
                    ? 'border-sky-400/35 bg-canvas'
                    : 'border-border-subtle bg-canvas/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                      stage.active
                        ? 'border-sky-400/30 bg-sky-400/10 text-accent'
                        : 'border-border-subtle bg-surface text-ink-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-medium text-ink">
                      {stage.label}
                    </h2>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {stage.description}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
