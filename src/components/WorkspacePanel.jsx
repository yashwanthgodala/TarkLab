import { lazy, Suspense, useState } from 'react';
import {
  FileCode2,
  Loader2,
  Play,
  Square,
  SquareTerminal,
  Trash2,
} from 'lucide-react';
import { usePyodide } from '../hooks/usePyodide.js';

const CodeEditor = lazy(() => import('./CodeEditor.jsx'));

const INITIAL_CODE = 'print("Welcome to TarkLab!")';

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

export default function WorkspacePanel() {
  const [code, setCode] = useState(INITIAL_CODE);
  const [hasRun, setHasRun] = useState(false);

  const { status, output, error, runCode, clearOutput, stopAndReset } =
    usePyodide();

  const statusInfo = STATUS_META[status] ?? STATUS_META.loading;
  const canRun = status === 'ready' || status === 'error';
  const canStop = status === 'running' || status === 'error';

  const handleRun = () => {
    if (!canRun) return;
    setHasRun(true);
    runCode(code);
  };

  const handleClear = () => {
    setHasRun(false);
    clearOutput();
  };

  const handleStop = () => {
    setHasRun(false);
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
      className="flex flex-1 flex-col bg-canvas md:h-full md:min-w-0"
    >
      {/* Code Editor — Top 65% */}
      <div className="flex min-h-[300px] flex-col border-b border-border-subtle md:min-h-0 md:basis-[65%]">
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated/60 px-3">
          <div className="flex h-full items-center gap-2 border-b-2 border-accent px-1.5 font-mono text-xs text-ink">
            <FileCode2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>main.py</span>
          </div>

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
        </div>

        <div
          className="min-h-0 flex-1 overflow-hidden bg-canvas"
          onKeyDownCapture={handleEditorKeyDownCapture}
        >
          <Suspense fallback={<EditorSkeleton />}>
            <CodeEditor value={code} onChange={(nextValue) => setCode(nextValue)} />
          </Suspense>
        </div>
      </div>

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
              disabled={!output && !error && !hasRun}
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                output || error || hasRun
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

          {!output && !error && status !== 'running' && (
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
