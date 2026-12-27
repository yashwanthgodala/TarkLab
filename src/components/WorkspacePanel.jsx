import { FileCode2, Play, SquareTerminal } from 'lucide-react';

const PLACEHOLDER_LINES = [
  { num: 1, text: '# TarkLab Python editor placeholder', muted: true },
  { num: 2, text: '# CodeMirror will be lazy-loaded in a future milestone.', muted: true },
  { num: 3, text: '', muted: false },
  { num: 4, text: 'def greet(name):', muted: false },
  { num: 5, text: '    return f"Hello, {name}! Ready to think in Python."', muted: false },
  { num: 6, text: '', muted: false },
  { num: 7, text: 'print(greet("learner"))', muted: false },
];

export default function WorkspacePanel() {
  return (
    <section
      aria-label="Coding Workspace"
      className="flex flex-1 flex-col bg-canvas md:h-full md:min-w-0"
    >
      {/* Editor Placeholder — Top 65% */}
      <div className="flex min-h-[300px] flex-col border-b border-border-subtle md:min-h-0 md:basis-[65%]">
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated/60 px-3">
          <div className="flex h-full items-center gap-2 border-b-2 border-accent px-1.5 font-mono text-xs text-ink">
            <FileCode2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>main.py</span>
          </div>

          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded border border-border-subtle bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-ink-subtle"
            title="Python runner will be added later"
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            <span>Run</span>
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 font-mono text-sm leading-6">
          <div className="space-y-0.5" aria-label="Editor placeholder content">
            {PLACEHOLDER_LINES.map((line) => (
              <div key={line.num} className="flex gap-4">
                <span className="w-5 shrink-0 select-none text-right text-xs leading-6 text-ink-subtle tabular-nums">
                  {line.num}
                </span>
                <span className={line.muted ? 'text-ink-subtle' : 'text-ink'}>
                  {line.text || '\u00A0'}
                </span>
              </div>
            ))}
          </div>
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
            Output will appear here once the Python runtime worker is connected.
          </p>
        </div>
      </div>
    </section>
  );
}
