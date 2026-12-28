import { useCallback, useState } from 'react';

const STORAGE_KEY = 'tarklab_progress_v1';
const LEGACY_COMPLETED_KEY = 'tarklab_completed_lessons';
const LEGACY_UNLOCKED_KEY = 'tarklab_unlocked_stage3';

const DEFAULT_PROGRESS = {
  completedLessons: [],
  unlockedStage3: [],
  passedQuestions: {},
  optimizedLessons: [],
  suboptimalLessons: [],
  completedBonuses: [],
  xp: 0,
  streak: 0,
  streakFreezes: 1,
  lastActiveDate: null,
  hintUsage: {},
};

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayDiff(prevKey, todayKey) {
  if (!prevKey) return null;
  const [py, pm, pd] = prevKey.split('-').map(Number);
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const prevUtc = Date.UTC(py, pm - 1, pd);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((todayUtc - prevUtc) / 86400000);
}

function readJsonArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        completedLessons: Array.isArray(parsed.completedLessons)
          ? parsed.completedLessons
          : [],
        unlockedStage3: Array.isArray(parsed.unlockedStage3)
          ? parsed.unlockedStage3
          : [],
        optimizedLessons: Array.isArray(parsed.optimizedLessons)
          ? parsed.optimizedLessons
          : [],
        suboptimalLessons: Array.isArray(parsed.suboptimalLessons)
          ? parsed.suboptimalLessons
          : [],
        completedBonuses: Array.isArray(parsed.completedBonuses)
          ? parsed.completedBonuses
          : [],
        passedQuestions:
          parsed.passedQuestions && typeof parsed.passedQuestions === 'object'
            ? parsed.passedQuestions
            : {},
        hintUsage:
          parsed.hintUsage && typeof parsed.hintUsage === 'object'
            ? parsed.hintUsage
            : {},
      };
    }

    // Migrate Milestone 4 progress smoothly if present
    const legacyCompleted = readJsonArray(LEGACY_COMPLETED_KEY);
    const legacyUnlocked = readJsonArray(LEGACY_UNLOCKED_KEY);
    return {
      ...DEFAULT_PROGRESS,
      completedLessons: legacyCompleted,
      unlockedStage3: legacyUnlocked,
      xp: legacyCompleted.length * 50,
      streak: legacyCompleted.length > 0 ? 1 : 0,
      lastActiveDate: legacyCompleted.length > 0 ? getTodayKey() : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function computeXpReward(hintsUsed) {
  if (hintsUsed === 0) return { amount: 50, label: 'Zero Hints Bonus!' };
  if (hintsUsed === 1) return { amount: 35, label: '1 Hint Used' };
  return { amount: 25, label: `${hintsUsed} Hints Used` };
}

export function useProgress() {
  const [progress, setProgress] = useState(loadInitialProgress);

  const updateProgress = useCallback((updater) => {
    setProgress((prev) => {
      const next = updater(prev);
      if (next !== prev) saveProgress(next);
      return next;
    });
  }, []);

  const unlockStage3 = useCallback(
    (lessonId) => {
      updateProgress((prev) => {
        if (prev.unlockedStage3.includes(lessonId)) return prev;
        return {
          ...prev,
          unlockedStage3: [...prev.unlockedStage3, lessonId],
        };
      });
    },
    [updateProgress]
  );

  const recordHintRevealed = useCallback(
    (lessonId, count) => {
      updateProgress((prev) => {
        const current = prev.hintUsage[lessonId] ?? 0;
        if (count <= current) return prev;
        return {
          ...prev,
          hintUsage: {
            ...prev.hintUsage,
            [lessonId]: count,
          },
        };
      });
    },
    [updateProgress]
  );

  const completeLesson = useCallback(
    (lessonId, { isOptimal = true } = {}) => {
      const alreadyCompleted = progress.completedLessons.includes(lessonId);
      const wasSuboptimal = progress.suboptimalLessons.includes(lessonId);
      const alreadyOptimized = progress.optimizedLessons.includes(lessonId);
      const hintsUsed = progress.hintUsage[lessonId] ?? 0;
      const reward = computeXpReward(hintsUsed);

      const today = getTodayKey();
      const diff = getDayDiff(progress.lastActiveDate, today);

      let nextStreak = progress.streak;
      let nextFreezes = progress.streakFreezes;
      let streakUsedFreeze = false;

      if (diff === null) {
        nextStreak = 1;
      } else if (diff === 0) {
        nextStreak = Math.max(progress.streak, 1);
      } else if (diff === 1) {
        nextStreak = progress.streak + 1;
      } else if (diff === 2 && progress.streakFreezes > 0) {
        nextFreezes = progress.streakFreezes - 1;
        nextStreak = progress.streak + 1;
        streakUsedFreeze = true;
      } else {
        nextStreak = 1;
      }

      const qualifiesForOptBonus =
        alreadyCompleted && wasSuboptimal && isOptimal && !alreadyOptimized;

      const xpAwarded = !alreadyCompleted
        ? reward.amount
        : qualifiesForOptBonus
          ? 25
          : 0;

      const rewardLabel = !alreadyCompleted
        ? reward.label
        : qualifiesForOptBonus
          ? 'Optimization Bonus!'
          : 'Already Mastered';

      updateProgress((prev) => {
        const done = prev.completedLessons.includes(lessonId);
        const nextSuboptimal =
          !isOptimal && !prev.optimizedLessons.includes(lessonId)
            ? prev.suboptimalLessons.includes(lessonId)
              ? prev.suboptimalLessons
              : [...prev.suboptimalLessons, lessonId]
            : prev.suboptimalLessons.filter((id) => !(isOptimal && id === lessonId));
        const nextOptimized =
          isOptimal && !prev.optimizedLessons.includes(lessonId)
            ? [...prev.optimizedLessons, lessonId]
            : prev.optimizedLessons;

        return {
          ...prev,
          completedLessons: done
            ? prev.completedLessons
            : [...prev.completedLessons, lessonId],
          unlockedStage3: prev.unlockedStage3.includes(lessonId)
            ? prev.unlockedStage3
            : [...prev.unlockedStage3, lessonId],
          suboptimalLessons: nextSuboptimal,
          optimizedLessons: nextOptimized,
          xp: prev.xp + xpAwarded,
          streak: nextStreak,
          streakFreezes: nextFreezes,
          lastActiveDate: today,
        };
      });

      return {
        xpAwarded,
        rewardLabel,
        streakUsedFreeze,
        alreadyCompleted,
        bonusAwarded: qualifiesForOptBonus,
      };
    },
    [progress, updateProgress]
  );

  const markQuestionPassed = useCallback(
    (lessonId, questionKey) => {
      updateProgress((prev) => {
        const existing = prev.passedQuestions[lessonId] ?? [];
        if (existing.includes(questionKey)) return prev;
        return {
          ...prev,
          passedQuestions: {
            ...prev.passedQuestions,
            [lessonId]: [...existing, questionKey],
          },
        };
      });
    },
    [updateProgress]
  );

  const awardBonusXp = useCallback(
    (bonusKey, amount = 20) => {
      if (!bonusKey || progress.completedBonuses.includes(bonusKey)) {
        return { xpAwarded: 0, alreadyCompleted: true };
      }

      updateProgress((prev) => {
        if (prev.completedBonuses.includes(bonusKey)) return prev;
        return {
          ...prev,
          completedBonuses: [...prev.completedBonuses, bonusKey],
          xp: prev.xp + amount,
        };
      });

      return { xpAwarded: amount, alreadyCompleted: false };
    },
    [progress.completedBonuses, updateProgress]
  );

  return {
    ...progress,
    unlockStage3,
    recordHintRevealed,
    completeLesson,
    markQuestionPassed,
    awardBonusXp,
  };
}
