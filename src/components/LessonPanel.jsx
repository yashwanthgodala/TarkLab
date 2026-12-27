import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Code2,
  Lock,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';

function renderInlineCode(text) {
  if (!text) return null;
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded border border-border-subtle bg-surface-elevated px-1 py-0.5 font-mono text-[12px] text-accent"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function LessonSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-5" aria-busy="true">
      <div className="h-5 w-44 animate-pulse rounded bg-surface-elevated" />
      <div className="h-4 w-full animate-pulse rounded bg-surface-elevated/80" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-surface-elevated/60" />
      <div className="h-28 w-full animate-pulse rounded-lg bg-canvas" />
    </div>
  );
}

export default function LessonPanel({
  lessons,
  activeLessonId,
  lesson,
  isLoading,
  loadError,
  activeStage,
  completedLessons,
  stage3Unlocked,
  onSelectLesson,
  onSelectStage,
  onPassStage2,
  onLoadCode,
}) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [answerFeedback, setAnswerFeedback] = useState(null);

  // Reset Stage 2 quiz feedback whenever the active lesson changes
  useEffect(() => {
    setSelectedOption(null);
    setAnswerFeedback(null);
  }, [activeLessonId]);

  const isCompleted = completedLessons.includes(activeLessonId);
  const canOpenStage3 = stage3Unlocked || isCompleted;

  const activeIndex = lessons.findIndex((item) => item.id === activeLessonId);
  const nextLesson =
    activeIndex >= 0 && activeIndex < lessons.length - 1
      ? lessons[activeIndex + 1]
      : null;

  const handleSelectOption = (index) => {
    if (!lesson?.stage2) return;
    setSelectedOption(index);

    if (index === lesson.stage2.correctIndex) {
      setAnswerFeedback({
        correct: true,
        message: lesson.stage2.explanation,
      });
      onPassStage2(activeLessonId);
    } else {
      setAnswerFeedback({
        correct: false,
        message: 'Not quite — trace each line again and try another option.',
      });
    }
  };

  const tabs = [
    { id: 1, label: '1. Learn', icon: BookOpen, locked: false },
    { id: 2, label: '2. Logic', icon: BrainCircuit, locked: false },
    { id: 3, label: '3. Code', icon: Code2, locked: !canOpenStage3 },
  ];

  return (
    <section
      aria-label="Lesson Area"
      className="flex flex-col border-b border-border-subtle bg-surface md:h-full md:w-[45%] md:min-w-[320px] md:overflow-y-auto md:border-r md:border-b-0 lg:w-[42%]"
    >
      {/* Lesson Switcher Header */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-border-subtle bg-surface-elevated/60 px-3 sm:px-4">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          Lessons
        </span>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose lesson">
          {lessons.map((item) => {
            const active = item.id === activeLessonId;
            const done = completedLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectLesson(item.id)}
                title={`${item.order}. ${item.title}${done ? ' (Completed)' : ''}`}
                className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded border px-2 font-mono text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                    : done
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400/60'
                      : 'border-border-subtle bg-canvas text-ink-muted hover:border-slate-500 hover:text-ink'
                }`}
              >
                <span className="tabular-nums">{item.order}</span>
                {done && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Tabs */}
      <div
        className="grid shrink-0 grid-cols-3 border-b border-border-subtle bg-surface-elevated/30"
        role="tablist"
        aria-label="Lesson stages"
      >
        {tabs.map((tab) => {
          const Icon = tab.locked ? Lock : tab.icon;
          const active = activeStage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={tab.locked}
              onClick={() => onSelectStage(tab.id)}
              title={
                tab.locked
                  ? 'Pass Stage 2 (Logic Trainer) to unlock the Code Challenge'
                  : tab.label
              }
              className={`flex items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 font-mono text-xs font-medium transition-colors ${
                active
                  ? 'border-accent bg-canvas/40 text-ink'
                  : tab.locked
                    ? 'cursor-not-allowed border-transparent text-ink-subtle/60'
                    : 'cursor-pointer border-transparent text-ink-muted hover:bg-canvas/20 hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      {isLoading ? (
        <LessonSkeleton />
      ) : loadError ? (
        <div className="p-5">
          <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
            Could not load lesson: {loadError}
          </div>
        </div>
      ) : lesson ? (
        <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
          {/* Lesson Title */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
                Lesson {lesson.order} of {lessons.length}
              </p>
              <h1 className="text-lg font-semibold tracking-tight text-ink">
                {lesson.title}
              </h1>
            </div>

            {isCompleted && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Passed
              </span>
            )}
          </div>

          {/* Stage 1: Learn */}
          {activeStage === 1 && (
            <div className="flex flex-col gap-4">
              <div className="space-y-2">
                <h2 className="text-sm font-medium text-ink">
                  {lesson.stage1.heading}
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {renderInlineCode(lesson.stage1.summary)}
                </p>
              </div>

              <div className="overflow-hidden rounded-lg border border-border-subtle bg-canvas">
                <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/50 px-3 py-1.5">
                  <span className="font-mono text-[11px] text-ink-subtle">
                    example.py
                  </span>
                  <button
                    type="button"
                    onClick={() => onLoadCode(lesson.stage1.snippet)}
                    className="cursor-pointer font-mono text-[11px] font-medium text-accent transition-colors hover:text-sky-200"
                  >
                    Load in Editor
                  </button>
                </div>
                <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-6 text-ink">
                  {lesson.stage1.snippet}
                </pre>
              </div>

              <div className="rounded-lg border border-sky-400/20 bg-sky-400/5 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
                <span className="font-mono font-medium text-accent">Tip: </span>
                {renderInlineCode(lesson.stage1.takeaway)}
              </div>

              <button
                type="button"
                onClick={() => onSelectStage(2)}
                className="mt-1 inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border border-sky-400/40 bg-sky-400/15 px-3.5 py-2 text-xs font-medium text-sky-200 transition-colors hover:border-sky-400/70 hover:bg-sky-400/25"
              >
                <span>Continue to Logic Trainer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Stage 2: Logic Trainer */}
          {activeStage === 2 && (
            <div className="flex flex-col gap-4">
              <p className="text-sm font-medium text-ink">
                {renderInlineCode(lesson.stage2.question)}
              </p>

              <pre className="overflow-x-auto rounded-lg border border-border-subtle bg-canvas p-3.5 font-mono text-xs leading-6 text-ink">
                {lesson.stage2.snippet}
              </pre>

              <div className="flex flex-col gap-2">
                {lesson.stage2.options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrectOption = idx === lesson.stage2.correctIndex;
                  let btnStyle =
                    'border-border-subtle bg-canvas text-ink hover:border-slate-500 hover:bg-surface-elevated';

                  if (isSelected && isCorrectOption) {
                    btnStyle =
                      'border-emerald-500/50 bg-emerald-500/15 text-emerald-200';
                  } else if (isSelected && !isCorrectOption) {
                    btnStyle =
                      'border-rose-500/50 bg-rose-500/15 text-rose-200';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left font-mono text-xs transition-colors ${btnStyle}`}
                    >
                      <span>{option}</span>
                      {isSelected &&
                        (isCorrectOption ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        ))}
                    </button>
                  );
                })}
              </div>

              {answerFeedback && (
                <div
                  className={`rounded-lg border px-3.5 py-3 text-xs leading-relaxed ${
                    answerFeedback.correct
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  <p className="font-medium">
                    {answerFeedback.correct ? 'Spot on!' : 'Try again'}
                  </p>
                  <p className="mt-1 opacity-90">{answerFeedback.message}</p>
                </div>
              )}

              {canOpenStage3 && (
                <button
                  type="button"
                  onClick={() => onSelectStage(3)}
                  className="mt-1 inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-200 transition-colors hover:border-emerald-400/70 hover:bg-emerald-500/25"
                >
                  <span>Start Code Challenge</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Stage 3: Code Challenge */}
          {activeStage === 3 && (
            <div className="flex flex-col gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 font-mono text-[11px] font-medium text-accent">
                  Challenge
                </span>
                <p className="text-sm leading-relaxed text-ink">
                  {renderInlineCode(lesson.stage3.prompt)}
                </p>
              </div>

              <div className="rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
                <span className="font-mono font-medium text-ink">Hint: </span>
                {renderInlineCode(lesson.stage3.hint)}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLoadCode(lesson.stage3.starterCode)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-canvas px-3 py-1.5 font-mono text-[11px] font-medium text-ink-muted transition-colors hover:border-slate-500 hover:text-ink"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Starter</span>
                </button>

                {isCompleted && nextLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(nextLesson.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors hover:border-emerald-400/70 hover:bg-emerald-500/25"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Next: {nextLesson.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <p className="text-xs leading-relaxed text-ink-subtle">
                Edit your code on the right, use{' '}
                <span className="font-mono text-ink-muted">Run</span> to test
                freely, then click{' '}
                <span className="font-mono text-emerald-300">Check Code</span>{' '}
                to run automated assertions.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
