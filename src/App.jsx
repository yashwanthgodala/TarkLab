import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import LessonPanel from './components/LessonPanel.jsx';
import WorkspacePanel from './components/WorkspacePanel.jsx';
import { LESSON_MANIFEST, loadLesson } from './data/lessons/manifest.js';

const COMPLETED_STORAGE_KEY = 'tarklab_completed_lessons';
const UNLOCKED_STORAGE_KEY = 'tarklab_unlocked_stage3';

function readStoredIds(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredIds(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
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

  const [completedLessons, setCompletedLessons] = useState(() =>
    readStoredIds(COMPLETED_STORAGE_KEY)
  );
  const [unlockedStage3, setUnlockedStage3] = useState(() =>
    readStoredIds(UNLOCKED_STORAGE_KEY)
  );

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

  const handleSelectLesson = useCallback((lessonId) => {
    setActiveLessonId(lessonId);
    setActiveStage(1);
  }, []);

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
      if (stage === 3 && lesson?.stage3?.starterCode) {
        setCode(lesson.stage3.starterCode);
      }
    },
    [activeLessonId, unlockedStage3, completedLessons, lesson]
  );

  const handlePassStage2 = useCallback((lessonId) => {
    setUnlockedStage3((prev) => {
      if (prev.includes(lessonId)) return prev;
      const next = [...prev, lessonId];
      writeStoredIds(UNLOCKED_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const handleChallengePass = useCallback(() => {
    setCompletedLessons((prev) => {
      if (prev.includes(activeLessonId)) return prev;
      const next = [...prev, activeLessonId];
      writeStoredIds(COMPLETED_STORAGE_KEY, next);
      return next;
    });
  }, [activeLessonId]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink md:h-screen md:overflow-hidden">
      <Navbar />

      <main className="flex flex-1 flex-col md:min-h-0 md:flex-row">
        <LessonPanel
          lessons={LESSON_MANIFEST}
          activeLessonId={activeLessonId}
          lesson={lesson}
          isLoading={isLoadingLesson}
          loadError={lessonError}
          activeStage={activeStage}
          completedLessons={completedLessons}
          stage3Unlocked={unlockedStage3.includes(activeLessonId)}
          onSelectLesson={handleSelectLesson}
          onSelectStage={handleSelectStage}
          onPassStage2={handlePassStage2}
          onLoadCode={setCode}
        />
        <WorkspacePanel
          code={code}
          onCodeChange={setCode}
          isChallengeStage={activeStage === 3}
          challengeTests={lesson?.stage3?.tests ?? ''}
          lessonTitle={lesson?.title ?? ''}
          onChallengePass={handleChallengePass}
        />
      </main>
    </div>
  );
}
