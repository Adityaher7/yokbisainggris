import type { Course, Lesson } from "../lib/api";

interface CourseListProps {
  courses: Course[];
  lessonsByCourse: Record<string, Lesson[]>;
  completedIds: string[];
  canComplete: boolean;
  busyAction: string | null;
  onCompleteLesson: (lessonId: string) => void;
}

export function CourseList({
  courses,
  lessonsByCourse,
  completedIds,
  canComplete,
  busyAction,
  onCompleteLesson,
}: CourseListProps) {
  return (
    <section>
      <h2 className="ybi-card-title" style={{ paddingLeft: "0.25rem" }}>
        <span>Courses &amp; Lessons</span>
        <span className="ybi-badge purple">{courses.length} Course</span>
      </h2>
      {courses.length === 0 ? (
        <div className="ybi-card">
          <p className="ybi-muted">Memuat courses...</p>
        </div>
      ) : (
        courses.map((course) => (
          <div key={course.id} className="ybi-course-card">
            <div className="ybi-row-between">
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800 }}>{course.title}</h3>
              <span className="ybi-badge purple">Level {course.level}</span>
            </div>
            {course.description && <p className="ybi-course-desc">{course.description}</p>}
            <ul className="ybi-lesson-list">
              {(lessonsByCourse[course.id] ?? []).map((lesson) => {
                const isDone = completedIds.includes(lesson.id);
                const isSaving = busyAction === `lesson:${lesson.id}`;
                return (
                  <li key={lesson.id} className={`ybi-lesson-item${isDone ? " done" : ""}`}>
                    <div className="ybi-lesson-meta">
                      <div className="ybi-lesson-head">
                        <strong>{lesson.title}</strong>
                        <span className="ybi-badge gold">+{lesson.xp_reward} XP</span>
                        {isDone && <span className="ybi-badge green">Selesai</span>}
                      </div>
                      <p className="ybi-lesson-content">{lesson.content}</p>
                    </div>
                    {canComplete && (
                      <button
                        type="button"
                        className={`ybi-btn ${isDone ? "ybi-btn-secondary" : "ybi-btn-primary"}`}
                        onClick={() => onCompleteLesson(lesson.id)}
                        disabled={busyAction !== null}
                      >
                        {isSaving ? "Menyimpan..." : isDone ? "Ulangi" : "Selesaikan"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
