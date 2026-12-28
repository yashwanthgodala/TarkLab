import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Snowflake, Zap } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import LessonPanel from './components/LessonPanel.jsx';
import WorkspacePanel from './components/WorkspacePanel.jsx';
import { LESSON_MANIFEST, loadLesson } from './data/lessons/manifest.js';
import { useProgress } from './hooks/useProgress.js';

const RunningNotesDrawer = lazy(() =>
  import('./components/RunningNotesDrawer.jsx')
);
const TutorDrawer = lazy(() => import('./components/TutorDrawer.jsx'));
const RoadmapModal = lazy(() => import('./components/RoadmapModal.jsx'));

const SOLUTIONS_STORAGE_KEY = 'tarklab_solutions';

function readStoredSolutions() {
  try {
    const raw = localStorage.getItem(SOLUTIONS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoredSolutions(solutions) {
  try {
    localStorage.setItem(SOLUTIONS_STORAGE_KEY, JSON.stringify(solutions));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export default function App() {
  const [activeLessonId, setActiveLessonId] = useState(LESSON_MANIFEST[0].id);
  const [activeStage, setActiveStage] = useState(1);
  const [lesson, setLesson] = useState(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(true);
  const [lessonError, setLessonError] = useState(null);
  const [code, setCode] = useState('print("Welcome to TarkLab!")');
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [xpToast, setXpToast] = useState(null);

  const [solutions, setSolutions] = useState(readStoredSolutions);
  const [hasOpenedNotes, setHasOpenedNotes] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [hasOpenedTutor, setHasOpenedTutor] = useState(false);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [hasOpenedRoadmap, setHasOpenedRoadmap] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);
  const [activeBonus, setActiveBonus] = useState(null);
  const [terminalError, setTerminalError] = useState('');

  const {
    completedLessons,
    unlockedStage3,
    completedBonuses,
    xp,
    streak,
    streakFreezes,
    hintUsage,
    unlockStage3,
    recordHintRevealed,
    completeLesson,
    awardBonusXp,
  } = useProgress();

  // Auto-dismiss CSS-only XP toast after animation finishes
  useEffect(() => {
    if (!xpToast) return;
    const timer = setTimeout(() => setXpToast(null), 3300);
    return () => clearTimeout(timer);
  }, [xpToast]);

  // Dynamically load ONLY the active lesson JSON chunk
  useEffect(() => {
    let cancelled = false;
    setIsLoadingLesson(true);
    setLessonError(null);

    loadLesson(activeLessonId)
      .then((data) => {
        if (cancelled) return;
        setLesson(data);
        setCode(data.stage1.snippet);
        setIsLoadingLesson(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLessonError(err instanceof Error ? err.message : String(err));
        setIsLoadingLesson(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeLessonId]);

  const handleOpenNotes = useCallback(() => {
    setIsTutorOpen(false);
    if (!hasOpenedNotes) {
      setHasOpenedNotes(true);
      requestAnimationFrame(() => setIsNotesOpen(true));
    } else {
      setIsNotesOpen(true);
    }
  }, [hasOpenedNotes]);

  const handleCloseNotes = useCallback(() => {
    setIsNotesOpen(false);
  }, []);

  const handleOpenTutor = useCallback(() => {
    setIsNotesOpen(false);
    if (!hasOpenedTutor) {
      setHasOpenedTutor(true);
      requestAnimationFrame(() => setIsTutorOpen(true));
    } else {
      setIsTutorOpen(true);
    }
  }, [hasOpenedTutor]);

  const handleCloseTutor = useCallback(() => {
    setIsTutorOpen(false);
  }, []);

  const handleOpenRoadmap = useCallback(() => {
    setIsNotesOpen(false);
    setIsTutorOpen(false);
    setHasOpenedRoadmap(true);
    setIsRoadmapOpen(true);
  }, []);

  const handleCloseRoadmap = useCallback(() => {
    setIsRoadmapOpen(false);
  }, []);

  const handleSelectLesson = useCallback(
    (lessonId) => {
      const idx = LESSON_MANIFEST.findIndex((item) => item.id === lessonId);
      if (idx < 0) return;

      // Strict sequential mastery lock: Lesson N+1 requires Lesson N complete
      const isUnlocked =
        idx === 0 || completedLessons.includes(LESSON_MANIFEST[idx - 1].id);
      if (!isUnlocked) return;

      setActiveLessonId(lessonId);
      setActiveStage(1);
      setActiveBonus(null);
      setTerminalError('');
    },
    [completedLessons]
  );

  const handleSelectStage = useCallback(
    (stage) => {
      if (
        stage === 3 &&
        !unlockedStage3.includes(activeLessonId) &&
        !completedLessons.includes(activeLessonId)
      ) {
        return;
      }

      setActiveStage(stage);
      setActiveBonus(null);
      if (stage === 3 && lesson?.stage3?.starterCode) {
        setCode(lesson.stage3.starterCode);
      }
    },
    [activeLessonId, unlockedStage3, completedLessons, lesson]
  );

  const handleSelectChallenge = useCallback(
    (bonus) => {
      if (!bonus) {
        setActiveBonus(null);
        if (lesson?.stage3?.starterCode) {
          setCode(lesson.stage3.starterCode);
        }
        return;
      }
      setActiveBonus(bonus);
      if (bonus.starterCode) {
        setCode(bonus.starterCode);
      }
    },
    [lesson]
  );

  const handleAwardBonus = useCallback(
    (bonusId, amount = 20, label = 'Bonus Puzzle Solved!') => {
      const reward = awardBonusXp(bonusId, amount);
      if (reward.xpAwarded > 0) {
        const pulseId = Date.now();
        setXpToast({
          id: pulseId,
          amount: reward.xpAwarded,
          label,
          usedFreeze: false,
        });
      }
      return reward;
    },
    [awardBonusXp]
  );

  const handleChallengePass = useCallback(
    (passingCode, options) => {
      // Save the learner's latest passing code for their Running Notes vault
      if (typeof passingCode === 'string') {
        setSolutions((prev) => {
          const next = { ...prev, [activeLessonId]: passingCode };
          writeStoredSolutions(next);
          return next;
        });
      }

      const reward = completeLesson(activeLessonId, options);
      const pulseId = Date.now();
      setCelebrateKey(pulseId);

      if (reward.xpAwarded > 0) {
        setXpToast({
          id: pulseId,
          amount: reward.xpAwarded,
          label: reward.rewardLabel,
          usedFreeze: reward.streakUsedFreeze,
        });
      } else if (reward.streakUsedFreeze) {
        setXpToast({
          id: pulseId,
          amount: 0,
          label: 'Streak Freeze saved your streak!',
          usedFreeze: true,
        });
      }

      return reward;
    },
    [activeLessonId, completeLesson]
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink md:h-screen md:overflow-hidden">
      <Navbar
        xp={xp}
        streak={streak}
        streakFreezes={streakFreezes}
        completedCount={completedLessons.length}
        totalLessons={LESSON_MANIFEST.length}
        onOpenNotes={handleOpenNotes}
        onOpenRoadmap={handleOpenRoadmap}
      />

      <main className="flex flex-1 flex-col md:min-h-0 md:flex-row">
        <LessonPanel
          lessons={LESSON_MANIFEST}
          activeLessonId={activeLessonId}
          lesson={lesson}
          isLoading={isLoadingLesson}
          loadError={lessonError}
          activeStage={activeStage}
          completedLessons={completedLessons}
          completedBonuses={completedBonuses}
          activeBonusId={activeBonus?.id ?? null}
          stage3Unlocked={unlockedStage3.includes(activeLessonId)}
          hintsUsedForLesson={hintUsage[activeLessonId] ?? 0}
          celebrateKey={celebrateKey}
          onSelectLesson={handleSelectLesson}
          onSelectStage={handleSelectStage}
          onSelectChallenge={handleSelectChallenge}
          onPassStage2={unlockStage3}
          onAwardBonus={handleAwardBonus}
          onRevealHint={recordHintRevealed}
          onLoadCode={setCode}
          onOpenRoadmap={handleOpenRoadmap}
        />
        <WorkspacePanel
          activeLessonId={activeLessonId}
          activeBonusId={activeBonus?.id ?? null}
          code={code}
          onCodeChange={setCode}
          isChallengeStage={activeStage === 3}
          challengeTests={
            activeBonus ? activeBonus.tests : lesson?.stage3?.tests ?? ''
          }
          lessonTitle={lesson?.title ?? ''}
          optimalComplexity={
            lesson?.optimalComplexity ??
            lesson?.stage3?.timeComplexity?.split(' ')[0] ??
            'O(n)'
          }
          complexityNote={lesson?.complexityNote ?? ''}
          benchmarkInput={lesson?.benchmarkInput ?? null}
          onChallengePass={handleChallengePass}
          onBonusPass={handleAwardBonus}
          onOpenTutor={handleOpenTutor}
          onTerminalErrorChange={setTerminalError}
        />
      </main>

      {hasOpenedRoadmap && (
        <Suspense fallback={null}>
          <RoadmapModal
            isOpen={isRoadmapOpen}
            onClose={handleCloseRoadmap}
            lessons={LESSON_MANIFEST}
            activeLessonId={activeLessonId}
            completedLessons={completedLessons}
            onSelectLesson={handleSelectLesson}
          />
        </Suspense>
      )}

      {hasOpenedNotes && (
        <Suspense fallback={null}>
          <RunningNotesDrawer
            isOpen={isNotesOpen}
            onClose={handleCloseNotes}
            lessons={LESSON_MANIFEST}
            completedLessons={completedLessons}
            solutions={solutions}
          />
        </Suspense>
      )}

      {hasOpenedTutor && (
        <Suspense fallback={null}>
          <TutorDrawer
            isOpen={isTutorOpen}
            onClose={handleCloseTutor}
            lessonTitle={lesson?.title ?? ''}
            prompt={
              activeStage === 3
                ? lesson?.stage3?.prompt ?? ''
                : lesson?.stage1?.summary ?? ''
            }
            userCode={code}
            terminalError={terminalError}
          />
        </Suspense>
      )}

      {/* CSS-only Variable-Reward XP Toast */}
      {xpToast && (
        <div
          key={xpToast.id}
          role="status"
          aria-live="polite"
          className="animate-xp-toast pointer-events-none fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-lg border border-emerald-400/45 bg-surface-elevated px-3.5 py-2.5 text-xs font-medium text-emerald-200 shadow-lg shadow-black/40"
        >
          {xpToast.usedFreeze && xpToast.amount === 0 ? (
            <Snowflake className="h-4 w-4 text-sky-300" aria-hidden="true" />
          ) : (
            <Zap className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          )}
          <span>
            {xpToast.amount > 0 ? `+${xpToast.amount} XP — ` : ''}
            {xpToast.label}
            {xpToast.usedFreeze && xpToast.amount > 0
              ? ' · Streak Freeze saved your streak!'
              : ''}
          </span>
        </div>
      )}
    </div>
  );
}
