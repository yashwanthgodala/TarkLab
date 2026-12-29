import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Code2,
  Compass,
  Gauge,
  NotebookPen,
  Share2,
  Sparkles,
  Terminal,
  XCircle,
  Zap,
} from 'lucide-react';

const PAIN_POINTS = [
  {
    icon: BookOpen,
    title: 'Passive tutorials bore you',
    description:
      'Watching hours of videos feels productive until you stare at a blank editor with no idea where to start.',
  },
  {
    icon: XCircle,
    title: 'Harsh "Wrong Answer" walls',
    description:
      'Most checkers reject your code with zero clue whether it was a spacing slip, an edge case, or a real logic bug.',
  },
  {
    icon: BrainCircuit,
    title: 'Scary jargon kills momentum',
    description:
      'Heavy textbooks throw dense terminology at beginners before they even build the intuition for how code behaves.',
  },
];

const SOLUTIONS = [
  {
    icon: Code2,
    title: 'Learn → Logic → Code',
    description:
      'Short concept cards, tricky dry-run logic puzzles, then Q1/Q2 coding challenges plus optional +20 XP Bonus Puzzles.',
    accent: 'text-sky-300 border-sky-400/25 bg-sky-400/10',
  },
  {
    icon: Gauge,
    title: 'In-Browser Python + "Why" Speed',
    description:
      'Run real Python instantly with zero setup. Every passing solution explains Why ~O(...) and gives a clear Scale tip.',
    accent: 'text-emerald-300 border-emerald-400/25 bg-emerald-500/10',
  },
  {
    icon: NotebookPen,
    title: 'Smart "My Watch-Outs" Notes',
    description:
      'Skips minor spacing typos and automatically saves only real conceptual watch-outs to your searchable Markdown notes.',
    accent: 'text-amber-300 border-amber-400/25 bg-amber-400/10',
  },
  {
    icon: Sparkles,
    title: 'Sub-second Socratic Tark AI',
    description:
      'Get concise hints and one guiding question grounded in your code and error — never full-solution spoilers.',
    accent: 'text-sky-200 border-slate-500/40 bg-surface-elevated',
  },
];

export default function HomePage({
  completedCount = 0,
  totalLessons = 8,
  nextLesson = null,
  xp = 0,
  streak = 0,
  onStart,
  onOpenRoadmap,
  onShare,
}) {
  const isReturning = completedCount > 0 || xp > 0 || streak > 0;
  const ctaLabel =
    isReturning && nextLesson
      ? `Continue Lesson ${nextLesson.order}`
      : isReturning
        ? 'Review Level 1'
        : 'Start Level 1 Free';

  const handleShareClick = async () => {
    const shareUrl = 'https://tarklab.vercel.app/?v=2';
    const shareTitle = 'TarkLab — Learn Python Through Puzzles';
    const shareText =
      'Learn Python & problem-solving through fun puzzles — no setup required.';

    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        onShare?.('Thanks for sharing TarkLab!');
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      onShare?.('Share message & link copied!');
    } catch {
      onShare?.(`Copy link: ${shareUrl}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-canvas text-ink">
      <div className="mx-auto flex max-w-5xl flex-col gap-14 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <section className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-[11px] text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>Level 1 · Getting Started (8 free lessons)</span>
            </div>

            <h1 className="text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-5xl">
              Think in Python.
              <br />
              <span className="text-accent">Solve real puzzles.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
              Learn Python &amp; problem-solving through fun puzzles — no setup
              required. Run code right in your browser with instant hints,
              Big-O clarity, and auto-built notes.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStart}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-400/60 bg-sky-400/15 px-5 py-2.5 text-sm font-medium text-sky-100 transition-colors hover:border-sky-400 hover:bg-sky-400/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenRoadmap}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-subtle bg-surface px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:border-slate-500 hover:bg-surface-elevated hover:text-ink"
              >
                <Compass className="h-4 w-4 text-sky-300" aria-hidden="true" />
                <span>View Roadmap</span>
              </button>
            </div>

            {isReturning && (
              <p className="font-mono text-xs text-ink-subtle tabular-nums">
                Progress saved: {completedCount}/{totalLessons} lessons · {xp} XP
                {streak > 0 ? ` · ${streak} day streak` : ''}
              </p>
            )}
          </div>

          {/* Crisp Minimal Code Preview Card */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated px-3.5 py-2.5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                  <Terminal className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>puzzle.py</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  O(n) · Passed
                </span>
              </div>

              <pre className="overflow-x-auto bg-canvas p-4 font-mono text-xs leading-6 text-ink">
                <span className="text-sky-300">def</span>{' '}
                <span className="text-ink">has_duplicate</span>(nums):{'\n'}
                {'    '}seen = <span className="text-amber-300">set</span>(){'\n'}
                {'    '}
                <span className="text-sky-300">for</span> n{' '}
                <span className="text-sky-300">in</span> nums:{'\n'}
                {'        '}
                <span className="text-sky-300">if</span> n{' '}
                <span className="text-sky-300">in</span> seen:{'\n'}
                {'            '}
                <span className="text-sky-300">return</span>{' '}
                <span className="text-emerald-300">True</span>{'\n'}
                {'        '}seen.add(n){'\n'}
                {'    '}
                <span className="text-sky-300">return</span>{' '}
                <span className="text-emerald-300">False</span>
              </pre>

              <div className="flex items-center justify-between border-t border-border-subtle bg-surface-elevated/50 px-3.5 py-2.5 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  +50 XP — Zero Hints!
                </span>
                <span className="text-ink-subtle">Why: 1 pass + set</span>
              </div>
            </div>
          </div>
        </section>

        {/* The Problem We Solve */}
        <section className="space-y-4">
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              The Problem
            </p>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Why most beginners quit coding early
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {PAIN_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-border-subtle bg-surface p-4 transition-colors hover:border-slate-600"
                >
                  <Icon
                    className="mb-3 h-4 w-4 text-amber-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How TarkLab Solves It */}
        <section className="space-y-4">
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              How TarkLab Solves It
            </p>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Built for curiosity, clarity, and daily momentum
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {SOLUTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-lg border border-border-subtle bg-surface p-4 transition-colors hover:border-slate-600"
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${item.accent}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Share Section */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border-subtle bg-surface-elevated/70 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="space-y-1">
            <h2 className="text-base font-semibold tracking-tight text-ink">
              Learning with friends beats learning alone
            </h2>
            <p className="text-xs text-ink-muted">
              Send TarkLab to a friend who wants to pick up Python without
              installing anything.
            </p>
          </div>

          <button
            type="button"
            onClick={handleShareClick}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-border-subtle bg-canvas px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-sky-400/60 hover:text-sky-200"
          >
            <Share2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Share with a Friend</span>
          </button>
        </section>

        <footer className="border-t border-border-subtle pt-5 text-center font-mono text-[11px] text-ink-subtle">
          TarkLab · Fast, dark-mode Python puzzles right in your browser
        </footer>
      </div>
    </div>
  );
}
