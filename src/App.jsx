import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Snowflake, Zap } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import HomePage from './components/HomePage.jsx';
import LessonPanel from './components/LessonPanel.jsx';
import WorkspacePanel from './components/WorkspacePanel.jsx';
import { LESSON_MANIFEST, loadLesson } from './data/lessons/manifest.js';
import { useProgress } from './hooks/useProgress.js';
import {
  classifyErrorToTheoryNote,
  classifyHintConcept,
  classifyStage2Concept,
  sanitizeStoredStruggles,
} from './utils/struggleClassifier.js';
import {
  loadFounderProfile,
  saveFounderProfile,
} from './utils/founderProfile.js';

const RunningNotesDrawer = lazy(() =>
  import('./components/RunningNotesDrawer.jsx')
);
const TutorDrawer = lazy(() => import('./components/TutorDrawer.jsx'));
const RoadmapModal = lazy(() => import('./components/RoadmapModal.jsx'));
const FounderSetupModal = lazy(() =>
  import('./components/FounderSetupModal.jsx')
);

const SOLUTIONS_STORAGE_KEY = 'tarklab_solutions';
const STRUGGLES_STORAGE_KEY = 'tarklab_struggles';
const MAX_STRUGGLES_PER_LESSON = 6;

function readStoredObject(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

function writeStoredObject(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export default function App() {
  const [view, setView] = useState('home');
  const [activeLessonId, setActiveLessonId] = useState(LESSON_MANIFEST[0].id);
  const [activeStage, setActiveStage] = useState(1);
  const [lesson, setLesson] = useState(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(true);
  const [lessonError, setLessonError] = useState(null);
  const [code, setCode] = useState('print("Welcome to TarkLab!")');
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [toast, setToast] = useState(null);

  const [solutions, setSolutions] = useState(() =>
    readStoredObject(SOLUTIONS_STORAGE_KEY)
  );
  const [struggles, setStruggles] = useState(() =>
    sanitizeStoredStruggles(readStoredObject(STRUGGLES_STORAGE_KEY))
  );

  const [hasOpenedNotes, setHasOpenedNotes] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [hasOpenedTutor, setHasOpenedTutor] = useState(false);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [hasOpenedRoadmap, setHasOpenedRoadmap] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);
  const [founder, setFounder] = useState(loadFounderProfile);
  const [hasOpenedFounder, setHasOpenedFounder] = useState(false);
  const [isFounderOpen, setIsFounderOpen] = useState(false);

  const [activeChallengeMode, setActiveChallengeMode] = useState('q1');
  const [activeBonus, setActiveBonus] = useState(null);
  const [terminalError, setTerminalError] = useState('');

  const {
    completedLessons,
    unlockedStage3,
    passedQuestions,
    completedBonuses,
    xp,
    streak,
    streakFreezes,
    hintUsage,
    unlockStage3,
    recordHintRevealed,
    completeLesson,
    markQuestionPassed,
    awardBonusXp,
  } = useProgress();

  const nextUncompletedLesson =
    LESSON_MANIFEST.find((item) => !completedLessons.includes(item.id)) ?? null;

  // Auto-dismiss CSS-only toast after animation finishes
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3300);
    return () => clearTimeout(timer);
  }, [toast]);

  // Dynamically load ONLY the active lesson JSON chunk when workspace opens
  useEffect(() => {
    if (view !== 'workspace') return;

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
  }, [view, activeLessonId]);

  const logStruggle = useCallback((lessonId, payload) => {
    if (!lessonId || !payload) return;

    let note = null;
    if (typeof payload === 'string') {
      note = payload.trim() || null;
    } else if (payload.type === 'stage2') {
      note = classifyStage2Concept(lessonId, { isBonus: payload.isBonus });
    } else if (payload.type === 'hint') {
      note = classifyHintConcept(lessonId);
    } else if (payload.type === 'error') {
      note = classifyErrorToTheoryNote(payload.errorText);
    }

    if (!note) return;

    setStruggles((prev) => {
      const existing = Array.isArray(prev[lessonId]) ? prev[lessonId] : [];
      if (existing.includes(note)) return prev;
      const nextList = [...existing, note].slice(-MAX_STRUGGLES_PER_LESSON);
      const next = { ...prev, [lessonId]: nextList };
      writeStoredObject(STRUGGLES_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const triggerToast = useCallback(
    ({ amount = 0, label = '', usedFreeze = false, isInfo = false }) => {
      const pulseId = Date.now();
      if (!isInfo) setCelebrateKey(pulseId);
      setToast({ id: pulseId, amount, label, usedFreeze, isInfo });
    },
    []
  );

  const handleGoHome = useCallback(() => {
    setView('home');
  }, []);

  const handleStartFromHome = useCallback(() => {
    const targetLesson = nextUncompletedLesson ?? LESSON_MANIFEST[0];
    setActiveLessonId(targetLesson.id);
    setActiveStage(1);
    setActiveChallengeMode('q1');
    setActiveBonus(null);
    setTerminalError('');
    setView('workspace');
  }, [nextUncompletedLesson]);

  const handleShareToast = useCallback(
    (message) => {
      triggerToast({ label: message, isInfo: true });
    },
    [triggerToast]
  );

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

  const handleOpenFounderSetup = useCallback(() => {
    setIsNotesOpen(false);
    setIsTutorOpen(false);
    setIsRoadmapOpen(false);
    setHasOpenedFounder(true);
    setIsFounderOpen(true);
  }, []);

  const handleCloseFounderSetup = useCallback(() => {
    setIsFounderOpen(false);
  }, []);

  const handleSaveFounder = useCallback(
    (nextFounder) => {
      setFounder(nextFounder);
      saveFounderProfile(nextFounder);
      triggerToast({ label: `Saved ${nextFounder.name}'s setup`, isInfo: true });
    },
    [triggerToast]
  );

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
      setActiveChallengeMode('q1');
      setActiveBonus(null);
      setTerminalError('');
      setView('workspace');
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
      setActiveChallengeMode('q1');
      setActiveBonus(null);
      if (stage === 3) {
        const savedQ1 = solutions[activeLessonId];
        if (savedQ1) {
          setCode(savedQ1);
        } else if (lesson?.stage3?.starterCode) {
          setCode(lesson.stage3.starterCode);
        }
      }
    },
    [activeLessonId, unlockedStage3, completedLessons, lesson, solutions]
  );

  const handleSelectChallenge = useCallback(
    (mode, bonus = null) => {
      setActiveChallengeMode(mode);
      if (mode === 'bonus' && bonus) {
        setActiveBonus(bonus);
        const savedBonus = solutions[`${activeLessonId}:bonus:${bonus.id}`];
        if (savedBonus) {
          setCode(savedBonus);
        } else if (bonus.starterCode) {
          setCode(bonus.starterCode);
        }
      } else if (mode === 'q2' && lesson?.stage3?.q2Challenge) {
        setActiveBonus(null);
        const savedQ2 = solutions[`${activeLessonId}:q2`];
        if (savedQ2) {
          setCode(savedQ2);
        } else {
          setCode(lesson.stage3.q2Challenge.starterCode);
        }
      } else {
        setActiveBonus(null);
        const savedQ1 = solutions[activeLessonId];
        if (savedQ1) {
          setCode(savedQ1);
        } else if (lesson?.stage3?.starterCode) {
          setCode(lesson.stage3.starterCode);
        }
      }
    },
    [activeLessonId, lesson, solutions]
  );

  const handleRevealHint = useCallback(
    (lessonId, count) => {
      recordHintRevealed(lessonId, count);
      logStruggle(lessonId, { type: 'hint' });
    },
    [recordHintRevealed, logStruggle]
  );

  const handleCheckFail = useCallback(
    (errorText) => {
      logStruggle(activeLessonId, { type: 'error', errorText });
    },
    [activeLessonId, logStruggle]
  );

  const handleQ1Pass = useCallback(
    (passingCode, options) => {
      if (typeof passingCode === 'string') {
        setSolutions((prev) => {
          const next = { ...prev, [activeLessonId]: passingCode };
          writeStoredObject(SOLUTIONS_STORAGE_KEY, next);
          return next;
        });
      }

      markQuestionPassed(activeLessonId, 'q1');

      const hasQ2 = Boolean(lesson?.stage3?.q2Challenge);
      const alreadyDone = completedLessons.includes(activeLessonId);
      const q2AlreadyPassed =
        !hasQ2 ||
        alreadyDone ||
        (passedQuestions[activeLessonId] ?? []).includes('q2');

      if (!q2AlreadyPassed) {
        return { xpAwarded: 0, rewardLabel: '', pendingQ2: true };
      }

      const reward = completeLesson(activeLessonId, options);
      if (reward.xpAwarded > 0) {
        triggerToast({
          amount: reward.xpAwarded,
          label: reward.rewardLabel,
          usedFreeze: reward.streakUsedFreeze,
        });
      } else if (reward.streakUsedFreeze) {
        triggerToast({
          label: 'Streak Freeze saved your streak!',
          usedFreeze: true,
        });
      }
      return reward;
    },
    [
      activeLessonId,
      lesson,
      completedLessons,
      passedQuestions,
      markQuestionPassed,
      completeLesson,
      triggerToast,
    ]
  );

  const handleQ2Pass = useCallback(
    (passingCode) => {
      if (typeof passingCode === 'string') {
        setSolutions((prev) => {
          const next = { ...prev, [`${activeLessonId}:q2`]: passingCode };
          writeStoredObject(SOLUTIONS_STORAGE_KEY, next);
          return next;
        });
      }

      markQuestionPassed(activeLessonId, 'q2');

      const alreadyDone = completedLessons.includes(activeLessonId);
      const q1AlreadyPassed =
        alreadyDone || (passedQuestions[activeLessonId] ?? []).includes('q1');

      if (!q1AlreadyPassed) {
        return { lessonJustCompleted: false, xpAwarded: 0 };
      }

      const reward = completeLesson(activeLessonId, { isOptimal: true });
      if (reward.xpAwarded > 0) {
        triggerToast({
          amount: reward.xpAwarded,
          label: reward.rewardLabel,
          usedFreeze: reward.streakUsedFreeze,
        });
      }
      return {
        lessonJustCompleted: !alreadyDone,
        xpAwarded: reward.xpAwarded,
        rewardLabel: reward.rewardLabel,
      };
    },
    [
      activeLessonId,
      completedLessons,
      passedQuestions,
      markQuestionPassed,
      completeLesson,
      triggerToast,
    ]
  );

  const handleAwardBonus = useCallback(
    (bonusId, amount = 20, label = 'Bonus Puzzle Solved!', passingCode) => {
      if (typeof passingCode === 'string') {
        setSolutions((prev) => {
          const next = {
            ...prev,
            [`${activeLessonId}:bonus:${bonusId}`]: passingCode,
          };
          writeStoredObject(SOLUTIONS_STORAGE_KEY, next);
          return next;
        });
      }

      const reward = awardBonusXp(bonusId, amount);
      if (reward.xpAwarded > 0) {
        triggerToast({ amount: reward.xpAwarded, label });
      }
      return reward;
    },
    [activeLessonId, awardBonusXp, triggerToast]
  );

  const activeChallengeTests =
    activeChallengeMode === 'bonus' && activeBonus
      ? activeBonus.tests
      : activeChallengeMode === 'q2' && lesson?.stage3?.q2Challenge
        ? lesson.stage3.q2Challenge.tests
        : lesson?.stage3?.tests ?? '';

  const activePromptForTutor =
    activeStage !== 3
      ? lesson?.stage1?.summary ?? ''
      : activeChallengeMode === 'bonus' && activeBonus
        ? activeBonus.prompt
        : activeChallengeMode === 'q2' && lesson?.stage3?.q2Challenge
          ? lesson.stage3.q2Challenge.prompt
          : lesson?.stage3?.prompt ?? '';

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-canvas text-ink md:h-screen md:overflow-hidden">
      <Navbar
        xp={xp}
        streak={streak}
        streakFreezes={streakFreezes}
        completedCount={completedLessons.length}
        totalLessons={LESSON_MANIFEST.length}
        founder={founder}
        onGoHome={handleGoHome}
        onOpenNotes={handleOpenNotes}
        onOpenRoadmap={handleOpenRoadmap}
        onOpenFounderSetup={handleOpenFounderSetup}
      />

      {view === 'home' ? (
        <HomePage
          completedCount={completedLessons.length}
          totalLessons={LESSON_MANIFEST.length}
          nextLesson={nextUncompletedLesson}
          xp={xp}
          streak={streak}
          onStart={handleStartFromHome}
          onOpenRoadmap={handleOpenRoadmap}
          onShare={handleShareToast}
        />
      ) : (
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
            passedQuestionsForLesson={passedQuestions[activeLessonId] ?? []}
            activeChallengeMode={activeChallengeMode}
            activeBonusId={activeBonus?.id ?? null}
            stage3Unlocked={unlockedStage3.includes(activeLessonId)}
            hintsUsedForLesson={hintUsage[activeLessonId] ?? 0}
            celebrateKey={celebrateKey}
            onSelectLesson={handleSelectLesson}
            onSelectStage={handleSelectStage}
            onSelectChallenge={handleSelectChallenge}
            onPassStage2={unlockStage3}
            onAwardBonus={handleAwardBonus}
            onLogStruggle={logStruggle}
            onRevealHint={handleRevealHint}
            onLoadCode={setCode}
            onOpenRoadmap={handleOpenRoadmap}
          />
          <WorkspacePanel
            activeLessonId={activeLessonId}
            activeChallengeMode={activeChallengeMode}
            activeBonusId={activeBonus?.id ?? null}
            code={code}
            onCodeChange={setCode}
            isChallengeStage={activeStage === 3}
            challengeTests={activeChallengeTests}
            lessonTitle={lesson?.title ?? ''}
            optimalComplexity={
              lesson?.optimalComplexity ??
              lesson?.stage3?.timeComplexity?.split(' ')[0] ??
              'O(n)'
            }
            complexityNote={lesson?.complexityNote ?? ''}
            benchmarkInput={lesson?.benchmarkInput ?? null}
            founder={founder}
            mission={lesson?.mission ?? null}
            onOpenFounderSetup={handleOpenFounderSetup}
            onChallengePass={handleQ1Pass}
            onQ2Pass={handleQ2Pass}
            onBonusPass={handleAwardBonus}
            onCheckFail={handleCheckFail}
            onOpenTutor={handleOpenTutor}
            onTerminalErrorChange={setTerminalError}
          />
        </main>
      )}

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
            struggles={struggles}
          />
        </Suspense>
      )}

      {hasOpenedTutor && (
        <Suspense fallback={null}>
          <TutorDrawer
            isOpen={isTutorOpen}
            onClose={handleCloseTutor}
            lessonTitle={lesson?.title ?? ''}
            prompt={activePromptForTutor}
            userCode={code}
            terminalError={terminalError}
          />
        </Suspense>
      )}

      {hasOpenedFounder && (
        <Suspense fallback={null}>
          <FounderSetupModal
            isOpen={isFounderOpen}
            founder={founder}
            onSave={handleSaveFounder}
            onClose={handleCloseFounderSetup}
          />
        </Suspense>
      )}

      {/* CSS-only Toast (XP, Streak Freeze, Share) */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`animate-xp-toast pointer-events-none fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-lg border bg-surface-elevated px-3.5 py-2.5 text-xs font-medium shadow-lg shadow-black/40 ${
            toast.isInfo
              ? 'border-sky-400/45 text-sky-200'
              : 'border-emerald-400/45 text-emerald-200'
          }`}
        >
          {toast.isInfo ? (
            <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
          ) : toast.usedFreeze && toast.amount === 0 ? (
            <Snowflake className="h-4 w-4 text-sky-300" aria-hidden="true" />
          ) : (
            <Zap className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          )}
          <span>
            {toast.amount > 0 ? `+${toast.amount} XP — ` : ''}
            {toast.label}
            {toast.usedFreeze && toast.amount > 0
              ? ' · Streak Freeze saved your streak!'
              : ''}
          </span>
        </div>
      )}
    </div>
  );
}
