import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Download,
  Lock,
  NotebookPen,
  Search,
  X,
} from 'lucide-react';
import { loadLesson } from '../data/lessons/manifest.js';

function buildMarkdownExport(
  unlockedLessons,
  notesById,
  solutions,
  struggles,
  totalCount
) {
  const dateStr = new Date().toISOString().slice(0, 10);
  const lines = [
    '# TarkLab — Python Running Notes',
    '',
    `> Exported on ${dateStr} · ${unlockedLessons.length}/${totalCount} lessons completed`,
    '',
  ];

  for (const meta of unlockedLessons) {
    const note = notesById[meta.id]?.runningNote;
    if (!note) continue;

    lines.push('---', '');
    lines.push(`## ${meta.order}. ${meta.title}`, '');
    lines.push(`**Definition:** ${note.definition}`, '');
    lines.push('**Syntax Pattern:**', '```python', note.syntax, '```', '');
    lines.push(`> **Common Trap:** ${note.commonTrap}`, '');

    const watchOuts = struggles[meta.id] ?? [];
    if (watchOuts.length > 0) {
      lines.push('### My Watch-Outs', '');
      for (const item of watchOuts) {
        lines.push(`- ${item}`);
      }
      lines.push('');
    }

    const savedSolution = solutions[meta.id];
    if (savedSolution) {
      lines.push('**Your Solution:**', '```python', savedSolution, '```', '');
    }
  }

  return lines.join('\n').trimEnd() + '\n';
}

function renderInlineCode(text) {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="whitespace-nowrap rounded border border-amber-400/25 bg-surface px-1 py-0.5 font-mono text-[11px] text-amber-100"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-amber-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function CopyButton({ text, label = 'Copy', tooltip = 'Copy to clipboard' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex cursor-pointer items-center gap-1 rounded border border-border-subtle bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-muted transition-colors hover:border-slate-500 hover:text-ink"
      title={tooltip}
    >
      {copied ? (
        <>
          <Check className="h-2.5 w-2.5 text-emerald-400" aria-hidden="true" />
          <span className="text-emerald-300">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-2.5 w-2.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export default function RunningNotesDrawer({
  isOpen,
  onClose,
  lessons,
  completedLessons,
  solutions,
  struggles = {},
}) {
  const [query, setQuery] = useState('');
  const [notesById, setNotesById] = useState({});
  const [expandedSolutions, setExpandedSolutions] = useState({});
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Dynamically load runningNote data for all completed lessons when opened
  useEffect(() => {
    if (!isOpen) return;
    const missingIds = completedLessons.filter((id) => !notesById[id]);
    if (missingIds.length === 0) return;

    let cancelled = false;
    setIsLoadingNotes(true);

    Promise.all(
      missingIds.map((id) => loadLesson(id).then((data) => [id, data]))
    )
      .then((entries) => {
        if (cancelled) return;
        setNotesById((prev) => {
          const next = { ...prev };
          for (const [id, data] of entries) {
            next[id] = data;
          }
          return next;
        });
        setIsLoadingNotes(false);
      })
      .catch(() => {
        if (!cancelled) setIsLoadingNotes(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, completedLessons, notesById]);

  const unlockedLessons = useMemo(
    () => lessons.filter((item) => completedLessons.includes(item.id)),
    [lessons, completedLessons]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filteredLessons = useMemo(() => {
    if (!normalizedQuery) return lessons;

    return lessons.filter((meta) => {
      if (!completedLessons.includes(meta.id)) {
        return meta.title.toLowerCase().includes(normalizedQuery);
      }
      const note = notesById[meta.id]?.runningNote;
      const haystack = [
        meta.title,
        note?.definition ?? '',
        note?.syntax ?? '',
        note?.commonTrap ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [lessons, completedLessons, notesById, normalizedQuery]);

  const toggleSolution = (lessonId) => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [lessonId]: !prev[lessonId],
    }));
  };

  const canExport =
    unlockedLessons.length > 0 &&
    unlockedLessons.some((meta) => Boolean(notesById[meta.id]?.runningNote));

  const handleExportMarkdown = () => {
    if (!canExport) return;
    const markdown = buildMarkdownExport(
      unlockedLessons,
      notesById,
      solutions,
      struggles,
      lessons.length
    );

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tarklab-python-notes.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`fixed inset-0 z-40 transition-all duration-200 ${
        isOpen
          ? 'visible pointer-events-auto opacity-100'
          : 'invisible pointer-events-none opacity-0'
      }`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Slide-Over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Running Notes Vault"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-border-subtle bg-surface shadow-2xl shadow-black/50 transition-transform duration-250 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-elevated px-4">
          <div className="flex items-center gap-2">
            <NotebookPen className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Running Notes
            </h2>
            <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] font-medium text-accent tabular-nums">
              {unlockedLessons.length}/{lessons.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-ink-muted transition-colors hover:border-border-subtle hover:bg-surface hover:text-ink"
            aria-label="Close Running Notes"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search Input */}
        <div className="shrink-0 border-b border-border-subtle bg-canvas/50 px-4 py-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              id="running-notes-search"
              name="runningNotesSearch"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, definition, syntax, or trap..."
              className="w-full rounded-md border border-border-subtle bg-canvas py-1.5 pr-3 pl-8 text-xs text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Notes List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {isLoadingNotes && (
            <p className="font-mono text-[11px] text-ink-subtle">
              Loading unlocked notes...
            </p>
          )}

          {filteredLessons.length === 0 ? (
            <div className="rounded-lg border border-border-subtle bg-canvas px-4 py-6 text-center text-xs text-ink-muted">
              No notes match <span className="font-mono text-ink">"{query}"</span>.
            </div>
          ) : (
            filteredLessons.map((meta) => {
              const isUnlocked = completedLessons.includes(meta.id);

              if (!isUnlocked) {
                return (
                  <div
                    key={meta.id}
                    className="flex items-center gap-3 rounded-lg border border-dashed border-border-subtle bg-canvas/40 p-3.5"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink-subtle">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-mono text-[11px] font-medium text-ink-muted">
                        {meta.order}. {meta.title}
                      </p>
                      <p className="text-xs text-ink-subtle">
                        Complete Lesson {meta.order} to unlock this note.
                      </p>
                    </div>
                  </div>
                );
              }

              const note = notesById[meta.id]?.runningNote;
              const savedSolution = solutions[meta.id];
              const isSolutionOpen = Boolean(expandedSolutions[meta.id]);

              return (
                <article
                  key={meta.id}
                  className="overflow-hidden rounded-lg border border-border-subtle bg-canvas"
                >
                  <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-3.5 py-2">
                    <h3 className="font-mono text-xs font-semibold text-ink">
                      {meta.order}. {meta.title}
                    </h3>
                    <span className="font-mono text-[10px] text-emerald-300">
                      Unlocked
                    </span>
                  </div>

                  {!note ? (
                    <div className="p-3.5 font-mono text-[11px] text-ink-subtle">
                      Loading note...
                    </div>
                  ) : (
                    <div className="space-y-3 p-3.5 text-xs">
                      {/* 1. 1-Line Definition */}
                      <div>
                        <p className="mb-1 font-mono text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
                          Definition
                        </p>
                        <p className="leading-relaxed text-ink">
                          {note.definition}
                        </p>
                      </div>

                      {/* 2. Syntax Pattern */}
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
                            Syntax Pattern
                          </p>
                          <CopyButton text={note.syntax} label="Copy" />
                        </div>
                        <pre className="overflow-x-auto rounded-md border border-border-subtle bg-surface p-2.5 font-mono text-[11px] leading-5 text-sky-200">
                          {note.syntax}
                        </pre>
                      </div>

                      {/* 3. Common Trap */}
                      <div className="flex items-start gap-2 rounded-md border border-amber-400/25 bg-amber-400/10 px-2.5 py-2 text-amber-200">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                          aria-hidden="true"
                        />
                        <p className="leading-relaxed">
                          <span className="font-semibold">Trap: </span>
                          {renderInlineCode(note.commonTrap)}
                        </p>
                      </div>

                      {/* 3b. Auto-Logged Concept Watch-Outs */}
                      {(struggles[meta.id]?.length ?? 0) > 0 && (
                        <div className="rounded-md border border-amber-400/20 bg-amber-400/[0.05] px-2.5 py-2">
                          <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                            My Watch-Outs
                          </p>
                          <ul className="list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-ink-muted">
                            {struggles[meta.id].map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* 4. Your Solution (collapsible) */}
                      <div className="overflow-hidden rounded-md border border-border-subtle bg-surface/60">
                        <button
                          type="button"
                          onClick={() => toggleSolution(meta.id)}
                          className="flex w-full cursor-pointer items-center justify-between px-2.5 py-1.5 text-left font-mono text-[11px] text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Code2 className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                            Your Solution
                          </span>
                          {isSolutionOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>

                        {isSolutionOpen && (
                          <div className="border-t border-border-subtle p-2.5">
                            {savedSolution ? (
                              <div className="space-y-2">
                                <div className="flex justify-end">
                                  <CopyButton text={savedSolution} label="Copy" />
                                </div>
                                <pre className="overflow-x-auto rounded border border-border-subtle bg-canvas p-2.5 font-mono text-[11px] leading-5 text-ink">
                                  {savedSolution}
                                </pre>
                              </div>
                            ) : (
                              <p className="text-[11px] text-ink-subtle">
                                Re-pass Stage 3 to save a snapshot of your
                                solution here.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Footer Export */}
        <div className="shrink-0 border-t border-border-subtle bg-surface-elevated/80 p-4">
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={!canExport}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-md border px-3.5 py-2 font-mono text-xs font-medium transition-colors ${
              canExport
                ? 'cursor-pointer border-sky-400/40 bg-sky-400/15 text-sky-200 hover:border-sky-400/70 hover:bg-sky-400/25'
                : 'cursor-not-allowed border-border-subtle bg-surface text-ink-subtle'
            }`}
            title={
              canExport
                ? 'Download unlocked notes as tarklab-python-notes.md'
                : 'Complete at least one lesson to export notes'
            }
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export as .md</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
