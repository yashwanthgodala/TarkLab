import { lazy, Suspense, useState } from 'react';
import { FileCode2, Play, SquareTerminal } from 'lucide-react';

const CodeEditor = lazy(() => import('./CodeEditor.jsx'));

const INITIAL_CODE = 'print("Welcome to TarkLab!")';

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
            disabled
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded border border-sky-400/25 bg-sky-400/10 px-3 py-1 font-mono text-[11px] font-medium text-accent/60"
            title="Python execution with Pyodide will be wired up in Milestone 3"
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            <span>Run</span>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden bg-canvas">
          <Suspense fallback={<EditorSkeleton />}>
            <CodeEditor value={code} onChange={(nextValue) => setCode(nextValue)} />
          </Suspense>
        </div>
      </div>

      {/* Terminal Output Placeholder — Bottom 35% */}
      <div className="flex min-h-[180px] flex-col bg-surface/60 md:min-h-0 md:basis-[35%]">
        <div className="flex h-9 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated/40 px-4">
          <div className="flex items-center gap-2 font-mono text-xs font-medium text-ink-muted">
            <SquareTerminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Terminal Output</span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-subtle">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-500" aria-hidden="true" />
            idle
          </span>
        </div>

        <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-6 text-ink-muted">
          <p>
            <span className="text-accent">$</span> python3 main.py
          </p>
          <p className="text-ink-subtle">
            Output will appear here once Pyodide is connected in Milestone 3.
          </p>
        </div>
      </div>
    </section>
  );
}
