import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Gauge,
  Lightbulb,
  Lock,
  RotateCcw,
  Sparkles,
  Tag,
  Trophy,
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
  completedBonuses = [],
  passedQuestionsForLesson = [],
  activeChallengeMode = 'q1',
  activeBonusId = null,
  stage3Unlocked,
  hintsUsedForLesson,
  celebrateKey,
  onSelectLesson,
  onSelectStage,
  onSelectChallenge,
  onPassStage2,
  onAwardBonus,
  onLogStruggle,
  onRevealHint,
  onLoadCode,
  onOpenRoadmap,
}) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [answerFeedback, setAnswerFeedback] = useState(null);
  const [bonusQuizState, setBonusQuizState] = useState({});
  const [hintsOpen, setHintsOpen] = useState(false);

  // Reset Stage 2 quiz feedback and collapse hints when switching lessons
  useEffect(() => {
    setSelectedOption(null);
    setAnswerFeedback(null);
    setBonusQuizState({});
    setHintsOpen(false);
  }, [activeLessonId]);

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
        message: 'Not quite — trace the edge case again and try another option.',
      });
      onLogStruggle?.(
        activeLessonId,
        `Stage 2 logic slip: re-check "${lesson.stage2.question.replace(/`/g, '').slice(0, 56)}"`
      );
    }
  };

  const handleSelectBonusOption = (q, idx) => {
    const correct = idx === q.correctIndex;
    setBonusQuizState((prev) => ({
      ...prev,
      [q.id]: { selected: idx, correct },
    }));
    if (correct) {
      onAwardBonus?.(q.id, 20, 'Bonus Logic Puzzle!');
    } else {
      onLogStruggle?.(
        activeLessonId,
        `Bonus logic slip: trace "${q.question.replace(/`/g, '').slice(0, 52)}" carefully.`
      );
    }
  };

  const handleRevealNextHint = () => {
    const totalHints = lesson?.stage3?.hints?.length ?? 0;
    if (hintsUsedForLesson >= totalHints) return;
    onRevealHint(activeLessonId, hintsUsedForLesson + 1);
  };

  const isCompleted = completedLessons.includes(activeLessonId);
  const canOpenStage3 = stage3Unlocked || isCompleted;

  const activeIndex = lessons.findIndex((item) => item.id === activeLessonId);
  const nextLesson =
    activeIndex >= 0 && activeIndex < lessons.length - 1
      ? lessons[activeIndex + 1]
      : null;

  const q1Passed = isCompleted || passedQuestionsForLesson.includes('q1');
  const q2Challenge = lesson?.stage3?.q2Challenge ?? null;
  const q2Passed =
    !q2Challenge || isCompleted || passedQuestionsForLesson.includes('q2');

  const hints = lesson?.stage3?.hints ?? [];
  const visibleTests = lesson?.stage3?.visibleTests ?? [];
  const bonusQuestions = lesson?.stage2?.bonusQuestions ?? [];
  const bonusChallenges = lesson?.stage3?.bonusChallenges ?? [];
  const activeBonus = activeBonusId
    ? bonusChallenges.find((b) => b.id === activeBonusId) ?? null
    : null;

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
      {/* Lesson Switcher Header with Strict Sequential Locks */}
      <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-border-subtle bg-surface-elevated/60 px-3 py-1.5 sm:px-4">
        <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted sm:text-[11px]">
          Level 1 ({completedLessons.length}/{lessons.length})
        </span>

        <div
          className="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Choose lesson"
        >
          {lessons.map((item, idx) => {
            const active = item.id === activeLessonId;
            const done = completedLessons.includes(item.id);
            const isUnlocked =
              idx === 0 || completedLessons.includes(lessons[idx - 1].id);
            const prevOrder = idx > 0 ? lessons[idx - 1].order : 1;

            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onSelectLesson(item.id)}
                title={
                  !isUnlocked
                    ? `Complete Lesson ${prevOrder} to unlock`
                    : `${item.order}. ${item.title}${done ? ' (Completed)' : ''}`
                }
                className={`inline-flex h-6 shrink-0 items-center gap-1 rounded border px-1.5 font-mono text-[11px] font-medium transition-colors ${
                  active
                    ? 'cursor-pointer border-sky-400/50 bg-sky-400/15 text-sky-200'
                    : done
                      ? 'cursor-pointer border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400/60'
                      : !isUnlocked
                        ? 'cursor-not-allowed border-border-subtle/70 bg-canvas/50 text-ink-subtle/60'
                        : 'cursor-pointer border-border-subtle bg-canvas text-ink-muted hover:border-slate-500 hover:text-ink'
                }`}
              >
                {!isUnlocked ? (
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                ) : null}
                <span className="tabular-nums">{item.order}</span>
                {done && (
                  <CheckCircle2
                    key={active && celebrateKey ? celebrateKey : item.id}
                    className={`h-3 w-3 rounded-full ${
                      active && celebrateKey ? 'animate-check-pulse' : ''
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenRoadmap}
            className="ml-1 inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-dashed border-sky-400/35 bg-sky-400/5 px-2 font-mono text-[10px] font-medium text-sky-300 transition-colors hover:border-sky-400/70 hover:bg-sky-400/15"
            title="View Level 2 (Smart Patterns) & Level 3 (Big Challenges)"
          >
            + Level 2 &amp; 3
          </button>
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
              <span
                key={celebrateKey || 'done'}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 ${
                  celebrateKey ? 'animate-check-pulse' : ''
                }`}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Mastered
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
                <span className="font-mono font-medium text-accent">Key insight: </span>
                {renderInlineCode(lesson.stage1.takeaway)}
              </div>

              {(lesson.runningNote?.commonTrap ||
                (Array.isArray(lesson.commonMistakes) &&
                  lesson.commonMistakes.length > 0)) && (
                <div className="rounded-lg border border-amber-400/25 bg-amber-400/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-amber-200/90">
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                        Common Mistakes
                      </p>
                      {lesson.runningNote?.commonTrap && (
                        <p>{renderInlineCode(lesson.runningNote.commonTrap)}</p>
                      )}
                      {Array.isArray(lesson.commonMistakes) &&
                        lesson.commonMistakes.length > 0 && (
                          <ul className="list-disc space-y-0.5 pl-4 text-amber-200/85">
                            {lesson.commonMistakes.map((mistake) => (
                              <li key={mistake}>{renderInlineCode(mistake)}</li>
                            ))}
                          </ul>
                        )}
                    </div>
                  </div>
                </div>
              )}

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
                    {answerFeedback.correct ? 'Sharp thinking!' : 'Try again'}
                  </p>
                  <p className="mt-1 opacity-90">
                    {renderInlineCode(answerFeedback.message)}
                  </p>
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

              {/* Optional Stage 2 Bonus Puzzles */}
              {bonusQuestions.map((bq) => {
                const state = bonusQuizState[bq.id];
                const solved = completedBonuses.includes(bq.id);
                return (
                  <div
                    key={bq.id}
                    className="mt-2 space-y-3 rounded-lg border border-dashed border-violet-400/35 bg-violet-500/[0.04] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                        Bonus Puzzle
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-violet-200">
                        {solved ? (
                          <>
                            <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                            Solved
                          </>
                        ) : (
                          'Optional · +20 XP'
                        )}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-ink">
                      {renderInlineCode(bq.question)}
                    </p>

                    <pre className="overflow-x-auto rounded border border-border-subtle bg-canvas p-2.5 font-mono text-[11px] leading-5 text-ink">
                      {bq.snippet}
                    </pre>

                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {bq.options.map((opt, idx) => {
                        const chosen = state?.selected === idx;
                        const isRight = idx === bq.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectBonusOption(bq, idx)}
                            className={`cursor-pointer rounded border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors ${
                              chosen && isRight
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                                : chosen && !isRight
                                  ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                                  : 'border-border-subtle bg-canvas text-ink-muted hover:border-violet-400/50 hover:text-ink'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {state && (
                      <p
                        className={`text-[11px] leading-relaxed ${
                          state.correct ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {state.correct
                          ? renderInlineCode(bq.explanation)
                          : 'Close — trace that line again and retry!'}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Stage 3: Code Challenge */}
          {activeStage === 3 && (
            <div className="flex flex-col gap-4">
              {/* Q1 / Q2 Required + Optional Bonus Switcher */}
              {(q2Challenge || bonusChallenges.length > 0) && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectChallenge?.('q1', null)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                      activeChallengeMode === 'q1'
                        ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                        : 'border-border-subtle bg-canvas text-ink-muted hover:border-slate-500 hover:text-ink'
                    }`}
                  >
                    <span>Q1 · Required</span>
                    {q1Passed && (
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    )}
                  </button>

                  {q2Challenge && (
                    <button
                      type="button"
                      onClick={() => onSelectChallenge?.('q2', null)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                        activeChallengeMode === 'q2'
                          ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                          : 'border-border-subtle bg-canvas text-ink-muted hover:border-slate-500 hover:text-ink'
                      }`}
                    >
                      <span>Q2 · Required</span>
                      {q2Passed && (
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      )}
                    </button>
                  )}

                  {bonusChallenges.map((bc) => {
                    const selected =
                      activeChallengeMode === 'bonus' && activeBonusId === bc.id;
                    const solved = completedBonuses.includes(bc.id);
                    return (
                      <button
                        key={bc.id}
                        type="button"
                        onClick={() => onSelectChallenge?.('bonus', bc)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                          selected
                            ? 'border-violet-400/55 bg-violet-500/20 text-violet-100'
                            : 'border-dashed border-violet-400/35 bg-violet-500/[0.05] text-violet-200 hover:border-violet-400/60'
                        }`}
                      >
                        <span>Bonus · Optional +20 XP</span>
                        {solved && (
                          <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeChallengeMode === 'q2' && q2Challenge ? (
                <div className="flex flex-col gap-4 rounded-lg border border-sky-400/25 bg-canvas p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-ink">
                      {q2Challenge.title}
                    </h2>
                    <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] font-medium text-accent">
                      {q2Passed ? 'Passed' : 'Q2 · Required'}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-ink">
                    {renderInlineCode(q2Challenge.prompt)}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadCode(q2Challenge.starterCode)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3 py-1.5 font-mono text-[11px] font-medium text-ink-muted transition-colors hover:border-slate-500 hover:text-ink"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset Q2 Starter</span>
                    </button>
                  </div>
                </div>
              ) : activeBonus ? (
                <div className="flex flex-col gap-4 rounded-lg border border-dashed border-violet-400/35 bg-violet-500/[0.04] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-ink">
                      {activeBonus.title}
                    </h2>
                    <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-violet-200">
                      {completedBonuses.includes(activeBonus.id)
                        ? 'Solved'
                        : 'Optional · +20 XP'}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-ink">
                    {renderInlineCode(activeBonus.prompt)}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadCode(activeBonus.starterCode)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-canvas px-3 py-1.5 font-mono text-[11px] font-medium text-ink-muted transition-colors hover:border-slate-500 hover:text-ink"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset Bonus Starter</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Pattern & Complexity Badges */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {lesson.stage3.patternTag && (
                      <span className="inline-flex items-center gap-1 rounded border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] font-medium text-accent">
                        <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                        {lesson.stage3.patternTag}
                      </span>
                    )}
                    {lesson.stage3.timeComplexity && (
                      <span className="inline-flex items-center gap-1 rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                        <Gauge className="h-2.5 w-2.5 text-amber-400" aria-hidden="true" />
                        {lesson.stage3.timeComplexity}
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-ink">
                    {renderInlineCode(lesson.stage3.prompt)}
                  </p>

                  {/* Visible Test Cases */}
                  {visibleTests.length > 0 && (
                    <div className="overflow-hidden rounded-lg border border-border-subtle bg-canvas">
                      <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                        <span>Test Coverage</span>
                        <span>+ hidden edge assertions</span>
                      </div>
                      <ul className="divide-y divide-border-subtle/70">
                        {visibleTests.map((t) => (
                          <li
                            key={t.kind}
                            className="flex items-start gap-2.5 px-3 py-2 text-xs text-ink-muted"
                          >
                            <span className="mt-0.5 w-14 shrink-0 rounded bg-surface-elevated px-1.5 py-0.5 text-center font-mono text-[10px] font-medium text-ink">
                              {t.kind}
                            </span>
                            <span className="leading-relaxed">
                              {renderInlineCode(t.label)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Collapsible Hint Ladder */}
                  {hints.length > 0 && (
                    <div className="overflow-hidden rounded-lg border border-amber-400/20 bg-amber-400/[0.03]">
                      <button
                        type="button"
                        onClick={() => setHintsOpen((prev) => !prev)}
                        className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/10"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Lightbulb className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                          Hint Ladder ({hintsUsedForLesson}/{hints.length})
                        </span>
                        <span className="inline-flex items-center gap-2 font-mono text-[10px] text-ink-subtle">
                          {hintsUsedForLesson === 0 && !isCompleted && (
                            <span className="text-emerald-300">0 hints = +50 XP</span>
                          )}
                          {hintsOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {hintsOpen && (
                        <div className="flex flex-col gap-2.5 border-t border-amber-400/15 p-3">
                          {hints.slice(0, hintsUsedForLesson).map((hint) => (
                            <div
                              key={hint.label}
                              className="rounded border border-border-subtle bg-canvas px-3 py-2 text-xs leading-relaxed text-ink-muted"
                            >
                              <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-amber-300">
                                {hint.label}
                              </p>
                              <p className="mt-1">{renderInlineCode(hint.text)}</p>
                            </div>
                          ))}

                          {hintsUsedForLesson < hints.length ? (
                            <button
                              type="button"
                              onClick={handleRevealNextHint}
                              className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-200 transition-colors hover:border-amber-400/60 hover:bg-amber-400/20"
                            >
                              <Lightbulb className="h-3 w-3" aria-hidden="true" />
                              <span>
                                Reveal {hints[hintsUsedForLesson].label}
                              </span>
                            </button>
                          ) : (
                            <p className="font-mono text-[10px] text-ink-subtle">
                              All hints revealed — no full solution spoilers!
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadCode(lesson.stage3.starterCode)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-subtle bg-canvas px-3 py-1.5 font-mono text-[11px] font-medium text-ink-muted transition-colors hover:border-slate-500 hover:text-ink"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset Starter</span>
                    </button>
                  </div>
                </>
              )}

              {/* Zeigarnik Next-Lesson Unlock Card */}
              {isCompleted && nextLesson && (
                <button
                  type="button"
                  onClick={() => onSelectLesson(nextLesson.id)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-emerald-400/40 bg-emerald-500/10 p-3.5 text-left transition-all hover:border-emerald-400/75 hover:bg-emerald-500/15"
                >
                  <div className="space-y-0.5">
                    <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Unlock Next Lesson → {nextLesson.title}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {nextLesson.teaser}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-emerald-300 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              )}

              {isCompleted && !nextLesson && (
                <div className="flex items-center gap-2.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200">
                  <Trophy className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>
                    Level 1 complete! You finished all {lessons.length} lessons.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
