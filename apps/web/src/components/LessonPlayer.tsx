import type { Course, Lesson } from "../lib/api";
import { getStrings } from "../lib/i18n";

interface LessonPlayerProps {
  course: Course;
  lessons: Lesson[];
  currentIndex: number;
  completedIds: string[];
  canComplete: boolean;
  busyAction: string | null;
  nativeModeEnabled?: boolean;
  onBack: () => void;
  onSelectIndex: (index: number) => void;
  onCompleteAndNext: (lessonId: string) => Promise<void>;
}

export function LessonPlayer({
  course,
  lessons,
  currentIndex,
  completedIds,
  canComplete,
  busyAction,
  nativeModeEnabled = false,
  onBack,
  onSelectIndex,
  onCompleteAndNext,
}: LessonPlayerProps) {
  const t = getStrings(nativeModeEnabled);
  const isFinished = currentIndex >= lessons.length;
  const currentLesson = !isFinished ? lessons[currentIndex] : null;
  const progressPct =
    lessons.length === 0
      ? 0
      : Math.min(100, Math.round(((isFinished ? lessons.length : currentIndex + 1) / lessons.length) * 100));

  if (isFinished) {
    return (
      <section className="ybi-card" style={{ textAlign: "center", padding: "2.25rem 1.5rem" }}>
        <span className="ybi-badge green" style={{ marginBottom: "0.75rem" }}>
          {t.courseCompletedBadge}
        </span>
        <h2 style={{ margin: "0.5rem 0 0.4rem", fontSize: "1.5rem", fontWeight: 800 }}>
          {t.courseCompletedTitle} {course.title}
        </h2>
        <p className="ybi-muted" style={{ marginBottom: "1.5rem" }}>
          {t.courseCompletedDesc(lessons.length)}
        </p>
        <div className="ybi-row" style={{ justifyContent: "center" }}>
          <button type="button" className="ybi-btn ybi-btn-primary" onClick={onBack}>
            {t.backToCourses}
          </button>
        </div>
      </section>
    );
  }

  if (!currentLesson) {
    return (
      <section className="ybi-card">
        <p className="ybi-muted">{t.lessonNotFound}</p>
        <button type="button" className="ybi-btn ybi-btn-secondary" onClick={onBack} style={{ marginTop: "1rem" }}>
          {t.back}
        </button>
      </section>
    );
  }

  const isDone = completedIds.includes(currentLesson.id);
  const isSaving = busyAction === `lesson:${currentLesson.id}`;
  const isLast = currentIndex === lessons.length - 1;

  return (
    <section className="ybi-card">
      <div className="ybi-row-between" style={{ marginBottom: "1rem" }}>
        <button type="button" className="ybi-btn ybi-btn-secondary" onClick={onBack} disabled={busyAction !== null}>
          {t.back}
        </button>
        <span className="ybi-badge blue">
          {t.lessonOf(currentIndex + 1, lessons.length)}
        </span>
      </div>

      <div className="ybi-progress-track" aria-label="Progress lesson">
        <div className="ybi-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="ybi-lesson-stage">
        <div className="ybi-row" style={{ marginBottom: "0.65rem" }}>
          <span className="ybi-badge blue">{course.title}</span>
          <span className="ybi-badge gold">+{currentLesson.xp_reward} XP</span>
          {isDone && <span className="ybi-badge green">{t.alreadyDone}</span>}
        </div>
        <h2 style={{ margin: "0 0 0.75rem", fontSize: "1.4rem", fontWeight: 800 }}>
          {currentLesson.title}
        </h2>
        <p style={{ margin: 0, fontSize: "1.02rem", lineHeight: 1.65 }}>
          {currentLesson.content}
        </p>
      </div>

      <div className="ybi-row-between">
        <button
          type="button"
          className="ybi-btn ybi-btn-secondary"
          disabled={currentIndex === 0 || busyAction !== null}
          onClick={() => onSelectIndex(currentIndex - 1)}
        >
          {t.previous}
        </button>

        {canComplete ? (
          <button
            type="button"
            className="ybi-btn ybi-btn-primary"
            disabled={busyAction !== null}
            onClick={() => void onCompleteAndNext(currentLesson.id)}
          >
            {isSaving
              ? t.saving
              : isLast
                ? t.finishCourse
                : t.completeAndNext}
          </button>
        ) : (
          <button
            type="button"
            className="ybi-btn ybi-btn-primary"
            onClick={() => onSelectIndex(currentIndex + 1)}
          >
            {isLast ? t.finishPreview : t.nextPreview}
          </button>
        )}
      </div>
    </section>
  );
}
