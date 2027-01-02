import { lazy, Suspense, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileCode2,
  Gauge,
  Laptop,
  Loader2,
  Play,
  Sparkles,
  Square,
  SquareTerminal,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import { usePyodide } from '../hooks/usePyodide.js';
import { isWhitespaceOrCaseOnlyMismatch } from '../utils/struggleClassifier.js';
import MissionStrip from './MissionStrip.jsx';

const CodeEditor = lazy(() => import('./CodeEditor.jsx'));

const STATUS_META = {
  loading: {
    label: 'Loading Python...',
    dotClass: 'bg-amber-400 animate-pulse',
    pillClass: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  },
  ready: {
    label: 'Python Ready',
    dotClass: 'bg-emerald-400',
    pillClass: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  },
  running: {
    label: 'Running...',
    dotClass: 'bg-sky-400 animate-pulse',
    pillClass: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  },
  error: {
    label: 'Error',
    dotClass: 'bg-rose-400',
    pillClass: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  },
};

function buildGradingScript(userCode, tests) {
  return [
    'import io as _tarklab_io, contextlib as _tarklab_ctx',
    '_tarklab_ns = {}',
    '_tarklab_buf = _tarklab_io.StringIO()',
    'with _tarklab_ctx.redirect_stdout(_tarklab_buf):',
    `    exec(compile(${JSON.stringify(userCode)}, "<main.py>", "exec"), _tarklab_ns)`,
    '_tarklab_output = _tarklab_buf.getvalue()',
    'if _tarklab_output:',
    '    print(_tarklab_output, end="")',
    '_tarklab_ns["_tarklab_output"] = _tarklab_output',
    `exec(compile(${JSON.stringify(tests)}, "<checks.py>", "exec"), _tarklab_ns)`,
  ].join('\n');
}

function EditorSkeleton() {
  return (
    <div
      className="flex h-full flex-col gap-2.5 bg-canvas p-4 font-mono text-xs text-ink-subtle"
      aria-busy="true"
      aria-label="Loading Python editor"
    >
      <div className="flex items-center gap-4">
        <span className="w-5 text-right tabular-nums opacity-40">1</span>
        <div className="h-4 w-56 animate-pulse rounded bg-surface-elevated" />
      </div>
      <div className="flex items-center gap-4">
        <span className="w-5 text-right tabular-nums opacity-40">2</span>
        <div className="h-4 w-36 animate-pulse rounded bg-surface-elevated/80" />
      </div>
      <div className="flex items-center gap-4">
        <span className="w-5 text-right tabular-nums opacity-40">3</span>
        <div className="h-4 w-44 animate-pulse rounded bg-surface-elevated/60" />
      </div>
    </div>
  );
}

function buildWhyComplexityLine(metrics) {
  if (!metrics) return '';
  if (metrics.reason) {
    return metrics.reason
      .replace(/^(Good|Optimal):\s*/i, '')
      .replace(/^\w/, (ch) => ch.toUpperCase());
  }
  if (metrics.estimated === 'O(1)') {
    return 'No loops or growing data structures — runs in a fixed number of steps.';
  }
  if (metrics.nestedLoops || metrics.estimated === 'O(n²)') {
    return 'A loop inside a loop repeats work for every element.';
  }
  if (metrics.estimated === 'O(n log n)') {
    return 'Sorting dominates runtime with O(n log n) comparisons.';
  }
  return 'A single loop processes each element once as input grows.';
}

function buildScaleTipLine(metrics) {
  if (!metrics) return '';
  if (metrics.scaleTip) return metrics.scaleTip;
  if (metrics.estimated === 'O(1)') {
    return 'Adding a loop over an input list would move this to O(n).';
  }
  if (metrics.estimated === 'O(n²)') {
    return 'Storing seen values in a dict or set avoids the inner loop and drops this to O(n).';
  }
  return 'Putting a loop inside a loop would jump this to O(n²).';
}

export default function WorkspacePanel({
  activeLessonId,
  activeChallengeMode = 'q1',
  activeBonusId,
  code,
  onCodeChange,
  isChallengeStage,
  challengeTests,
  lessonTitle,
  optimalComplexity,
  complexityNote,
  benchmarkInput,
  founder,
  mission,
  onOpenFounderSetup,
  onChallengePass,
  onQ2Pass,
  onBonusPass,
  onCheckFail,
  onOpenTutor,
  onTerminalErrorChange,
}) {
  const [hasRun, setHasRun] = useState(false);
  const [checkResult, setCheckResult] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [missionState, setMissionState] = useState('idle');
  const [shields, setShields] = useState(3);
  const [storyLine, setStoryLine] = useState('');
  const [missionPulse, setMissionPulse] = useState(0);

  const { status, output, error, runCode, clearOutput, stopAndReset } =
    usePyodide();

  // Restore all 3 Energy Shields when switching to a different lesson
  useEffect(() => {
    setShields(3);
  }, [activeLessonId]);

  // Clear stale terminal output, errors, pass banner, and Complexity Card on lesson or challenge switch
  useEffect(() => {
    setHasRun(false);
    setCheckResult(null);
    setMetrics(null);
    setMissionState('idle');
    setStoryLine('');
    clearOutput();
    onTerminalErrorChange?.('');
  }, [
    activeLessonId,
    activeChallengeMode,
    activeBonusId,
    clearOutput,
    onTerminalErrorChange,
  ]);

  // Keep parent informed of the latest terminal error for Tark AI context
  useEffect(() => {
    onTerminalErrorChange?.(error || '');
  }, [error, onTerminalErrorChange]);

  const statusInfo = STATUS_META[status] ?? STATUS_META.loading;
  const canRun = status === 'ready' || status === 'error';
  const canStop = status === 'running';

  const handleRun = async () => {
    if (!canRun) return;
    setHasRun(true);
    setCheckResult(null);
    setMetrics(null);
    setMissionState('running');
    setStoryLine('Scanning code inside your {{workspace}}...');
    const res = await runCode(code);
    if (!res) {
      setMissionState('idle');
      setStoryLine('');
      return;
    }
    if (res.error) {
      setMissionPulse((n) => n + 1);
      setMissionState('hit');
      setStoryLine('Runtime hiccup during Run — fix it before checking.');
    } else {
      setMissionState('idle');
      setStoryLine('Run finished cleanly. Click Check Code when ready!');
    }
  };

  const handleCheckCode = async () => {
    if (!canRun || !challengeTests) return;
    setHasRun(true);
    setCheckResult(null);
    setMetrics(null);
    setMissionState('running');
    setStoryLine('Testing your {{product}} against edge cases...');

    const script = buildGradingScript(code, challengeTests);
    const isBonus = activeChallengeMode === 'bonus' && Boolean(activeBonusId);
    const isQ2 = activeChallengeMode === 'q2';
    const benchmark =
      isBonus || isQ2
        ? null
        : {
            userCode: code,
            optimalComplexity: optimalComplexity || 'O(n)',
            complexityNote: complexityNote || '',
            ...(benchmarkInput || {}),
          };
    const result = await runCode(script, benchmark);
    if (!result) {
      setMissionState('idle');
      setStoryLine('');
      return;
    }

    if (!result.error) {
      setMissionPulse((n) => n + 1);

      if (isBonus) {
        const reward = onBonusPass?.(
          activeBonusId,
          20,
          'Bonus Puzzle Solved!',
          code
        );
        const xpSuffix =
          reward && reward.xpAwarded > 0
            ? ` (+${reward.xpAwarded} XP)`
            : ' (Already solved)';
        setMissionState('advance');
        setStoryLine(
          'Bonus shipped! Extra XP added to {{name}}\'s {{brand}}.'
        );
        setCheckResult({
          passed: true,
          message: `Bonus Puzzle passed!${xpSuffix}`,
        });
        return;
      }

      if (isQ2) {
        const res = onQ2Pass?.(code);
        const suffix =
          res?.lessonJustCompleted && res.xpAwarded > 0
            ? ` Lesson unlocked! (+${res.xpAwarded} XP — ${res.rewardLabel})`
            : res?.lessonJustCompleted
              ? ' Lesson complete!'
              : ' Finish Q1 to unlock the next lesson.';
        setMissionState('advance');
        setStoryLine(
          mission?.passLine || 'Q2 shipped cleanly — great momentum!'
        );
        setCheckResult({
          passed: true,
          message: `Q2 passed!${suffix}`,
        });
        return;
      }

      const nextMetrics = result.metrics ?? null;
      setMetrics(nextMetrics);
      const isOptimal = nextMetrics ? nextMetrics.isOptimal : true;
      setMissionState(isOptimal ? 'turbo' : 'advance');
      setStoryLine(
        isOptimal
          ? mission?.turboLine ||
              mission?.passLine ||
              'Optimal Big-O! Turbo speed unlocked.'
          : mission?.passLine || 'Shipped! Optimize Big-O anytime for +25 XP.'
      );
      const reward = onChallengePass(code, { isOptimal });
      const xpSuffix =
        reward && reward.xpAwarded > 0
          ? ` (+${reward.xpAwarded} XP — ${reward.rewardLabel})`
          : reward?.pendingQ2
            ? ' (Now finish Q2 to unlock the next lesson!)'
            : ' (Already completed)';
      setCheckResult({
        passed: true,
        message: `Q1 checks passed!${xpSuffix}`,
      });
    } else if (isWhitespaceOrCaseOnlyMismatch(result.error)) {
      // Do NOT crack a shield on formatting/whitespace-only slips
      setMissionState('idle');
      setStoryLine(
        'Tiny spacing/case slip — shields intact! Double-check the exact text.'
      );
      setCheckResult({
        passed: false,
        isFormatHint: true,
        message:
          'Almost there! Your logic looks right — double-check the exact spacing or capitalization in the output.',
      });
    } else {
      onCheckFail?.(result.error);
      setShields((prev) => Math.max(0, prev - 1));
      setMissionPulse((n) => n + 1);
      setMissionState('hit');
      setStoryLine(
        mission?.failLine ||
          'Logic bug cracked a shield — check the error details and retry.'
      );
      setCheckResult({
        passed: false,
        isFormatHint: false,
        message:
          'Some checks failed — review the error details below and try again.',
      });
    }
  };

  const handleClear = () => {
    setHasRun(false);
    setCheckResult(null);
    setMetrics(null);
    setMissionState('idle');
    setStoryLine('');
    clearOutput();
  };

  const handleStop = () => {
    setHasRun(false);
    setCheckResult(null);
    setMetrics(null);
    setMissionState('idle');
    setStoryLine('Execution stopped. Ready when you are, {{name}}.');
    stopAndReset();
  };

  const handleEditorKeyDownCapture = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      handleRun();
    }
  };

  return (
    <section
      aria-label="Coding Workspace"
      className="flex min-w-0 max-w-full flex-1 flex-col overflow-x-hidden bg-canvas md:h-full"
    >
      {/* Code Editor — Top 65% */}
      <div className="flex min-h-[280px] min-w-0 flex-col border-b border-border-subtle md:min-h-0 md:basis-[65%]">
        <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-surface-elevated/60 px-3 py-1">
          <div className="flex h-full items-center gap-2 border-b-2 border-accent px-1.5 font-mono text-xs text-ink">
            <FileCode2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>main.py</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRun}
              disabled={!canRun}
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                canRun
                  ? 'cursor-pointer border-sky-400/40 bg-sky-400/15 text-sky-200 hover:border-sky-400/70 hover:bg-sky-400/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                  : 'cursor-not-allowed border-border-subtle bg-surface text-ink-subtle'
              }`}
              title={
                status === 'loading'
                  ? 'Waiting for Python runtime to load...'
                  : 'Run Python (Ctrl+Enter / Cmd+Enter)'
              }
            >
              {status === 'loading' || status === 'running' ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{status === 'running' ? 'Running' : 'Run'}</span>
            </button>

            {isChallengeStage && (
              <button
                type="button"
                onClick={handleCheckCode}
                disabled={!canRun || !challengeTests}
                className={`inline-flex items-center gap-1.5 rounded border px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                  canRun && challengeTests
                    ? 'cursor-pointer border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:border-emerald-400/75 hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400'
                    : 'cursor-not-allowed border-border-subtle bg-surface text-ink-subtle'
                }`}
                title="Run automated challenge assertions against your code"
              >
                <ClipboardCheck className="h-3 w-3" aria-hidden="true" />
                <span>Check Code</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenTutor}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-violet-400/35 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-violet-200 transition-colors hover:border-violet-400/65 hover:bg-violet-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              title="Open Tark AI (Socratic hints, no spoilers)"
            >
              <Sparkles className="h-3 w-3 text-violet-300" aria-hidden="true" />
              <span className="hidden sm:inline">Ask Tark AI</span>
            </button>
          </div>
        </div>

        <div
          className="min-h-0 min-w-0 flex-1 overflow-hidden bg-canvas"
          onKeyDownCapture={handleEditorKeyDownCapture}
        >
          {isChallengeStage && (
            <div className="flex items-start gap-2 border-b border-sky-400/20 bg-sky-400/[0.06] px-3 py-2 text-[11px] leading-relaxed text-sky-200 md:hidden">
              <Laptop
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span>
                Tip: Coding is best on a laptop/desktop. You can review Learn,
                Logic &amp; Notes right here.
              </span>
            </div>
          )}
          <Suspense fallback={<EditorSkeleton />}>
            <CodeEditor value={code} onChange={onCodeChange} />
          </Suspense>
        </div>
      </div>

      {/* Founder Mission Strip — Compact above Terminal */}
      <MissionStrip
        founder={founder}
        mission={mission}
        missionState={missionState}
        shields={shields}
        storyLine={storyLine}
        pulseKey={missionPulse}
        onOpenSetup={onOpenFounderSetup}
      />

      {/* Terminal Output — Bottom 35% */}
      <div className="flex min-h-[180px] flex-col bg-surface/60 md:min-h-0 md:basis-[35%]">
        <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border-subtle bg-surface-elevated/40 px-3 sm:px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-ink-muted">
              <SquareTerminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Terminal</span>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${statusInfo.pillClass}`}
              role="status"
              aria-live="polite"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`}
                aria-hidden="true"
              />
              {statusInfo.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleStop}
              disabled={!canStop}
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                canStop
                  ? 'cursor-pointer border-rose-400/35 bg-rose-500/10 text-rose-300 hover:border-rose-400/60 hover:bg-rose-500/20'
                  : 'cursor-not-allowed border-border-subtle bg-surface/60 text-ink-subtle/70'
              }`}
              title="Stop execution and restart the Python worker"
            >
              <Square className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Stop</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!output && !error && !hasRun && !checkResult}
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                output || error || hasRun || checkResult
                  ? 'cursor-pointer border-border-subtle bg-surface text-ink-muted hover:border-slate-500 hover:text-ink'
                  : 'cursor-not-allowed border-border-subtle bg-surface/60 text-ink-subtle/70'
              }`}
              title="Clear terminal output"
            >
              <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-6">
          <p className="mb-2 text-ink-subtle">
            <span className="text-accent">$</span> python3 main.py
          </p>

          {checkResult && (
            <div
              className={`mb-2.5 flex items-center gap-2 rounded-md border px-3 py-2 text-xs ${
                checkResult.passed
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : checkResult.isFormatHint
                    ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
                    : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
              }`}
            >
              {checkResult.passed ? (
                <CheckCircle2 className="animate-check-pulse h-4 w-4 shrink-0 rounded-full text-emerald-400" />
              ) : checkResult.isFormatHint ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
              )}
              <span>{checkResult.message}</span>
            </div>
          )}

          {checkResult?.passed && metrics && (
            <div
              className={`mb-3 rounded-lg border p-3 text-xs ${
                metrics.isOptimal
                  ? 'border-emerald-500/30 bg-canvas'
                  : 'border-amber-400/35 bg-amber-400/[0.06]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ink">
                  <Gauge
                    className={`h-3.5 w-3.5 ${
                      metrics.isOptimal ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                    aria-hidden="true"
                  />
                  Complexity &amp; Consequence
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
                    metrics.isOptimal
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-amber-400/40 bg-amber-400/10 text-amber-200'
                  }`}
                >
                  Your code: ~{metrics.estimated} | Target: {metrics.optimal}
                </span>
              </div>

              <div className="mt-1.5 space-y-1 font-sans text-[11px] leading-relaxed">
                <p className="text-ink">
                  <span className="font-mono font-semibold text-accent">
                    Why ~{metrics.estimated}:{' '}
                  </span>
                  {buildWhyComplexityLine(metrics)}
                </p>
                <p className="text-ink-muted">
                  <span className="font-mono font-semibold text-amber-300">
                    Scale tip:{' '}
                  </span>
                  {buildScaleTipLine(metrics)}
                </p>
              </div>

              {metrics.smallMs !== null && metrics.largeMs !== null && (
                <div className="mt-2.5 space-y-1.5 font-mono text-[10px]">
                  <div className="flex items-center gap-2">
                    <span className="w-24 shrink-0 text-ink-subtle tabular-nums">
                      n={metrics.smallN}: {metrics.smallMs}ms
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                      <div
                        className="h-full rounded-full bg-sky-400/80 transition-[width] duration-500"
                        style={{
                          width: `${Math.max(
                            4,
                            Math.min(
                              100,
                              (metrics.smallMs /
                                Math.max(metrics.largeMs, metrics.smallMs, 0.001)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-24 shrink-0 text-ink-muted tabular-nums">
                      n={metrics.largeN}: {metrics.largeMs}ms
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${
                          metrics.isOptimal ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                        style={{
                          width: `${Math.max(
                            6,
                            Math.min(
                              100,
                              (metrics.largeMs /
                                Math.max(metrics.largeMs, metrics.smallMs, 0.001)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                    {metrics.ratio !== null && (
                      <span
                        className={`w-14 shrink-0 text-right tabular-nums ${
                          metrics.isOptimal ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {metrics.ratio}×
                      </span>
                    )}
                  </div>
                </div>
              )}

              {metrics.note && (
                <p className="mt-2 font-sans text-[11px] leading-relaxed text-ink-muted">
                  {metrics.note}
                </p>
              )}

              {!metrics.isOptimal && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 font-mono text-[10px] font-medium text-amber-200">
                  <Zap className="h-3 w-3 text-amber-400" aria-hidden="true" />
                  <span>Optimize for +25 Bonus XP (optional — next lesson unlocked)</span>
                </div>
              )}
            </div>
          )}

          {status === 'running' && (
            <p className="text-ink-muted">Executing...</p>
          )}

          {output && (
            <pre className="whitespace-pre-wrap break-words text-ink">
              {output}
            </pre>
          )}

          {error && (
            <pre className="mt-2 whitespace-pre-wrap break-words rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-rose-300">
              {error}
            </pre>
          )}

          {!output && !error && !checkResult && status !== 'running' && (
            <p className="text-ink-subtle">
              {hasRun
                ? '(program finished with no output)'
                : status === 'loading'
                  ? 'Warming up Python in the background...'
                  : 'Click Run (or press Ctrl+Enter / Cmd+Enter) to execute your code.'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
