import type { Course, Lesson } from "../lib/api";
import { getStrings } from "../lib/i18n";

interface CourseListProps {
  courses: Course[];
  lessonsByCourse: Record<string, Lesson[]>;
  completedIds: string[];
  nativeModeEnabled?: boolean;
  onStartLesson: (courseId: string, lessonIndex: number) => void;
}

export function CourseList({
  courses,
  lessonsByCourse,
  completedIds,
  nativeModeEnabled = false,
  onStartLesson,
}: CourseListProps) {
  const t = getStrings(nativeModeEnabled);

  return (
    <section>
      <h2 className="ybi-card-title" style={{ paddingLeft: "0.25rem" }}>
        <span>{t.chooseCourse}</span>
        <span className="ybi-badge blue">
          {courses.length} {t.courseCountSuffix}
        </span>
      </h2>
      {courses.length === 0 ? (
        <div className="ybi-card">
          <p className="ybi-muted">{t.loadingCourses}</p>
        </div>
      ) : (
        courses.map((course) => {
          const lessons = lessonsByCourse[course.id] ?? [];
          const doneCount = lessons.filter((l) => completedIds.includes(l.id)).length;
          const nextIndex = lessons.findIndex((l) => !completedIds.includes(l.id));
          const startIndex = nextIndex === -1 ? 0 : nextIndex;

          return (
            <div key={course.id} className="ybi-course-card">
              <div className="ybi-row-between">
                <div>
                  <div className="ybi-row" style={{ gap: "0.5rem" }}>
                    <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800 }}>{course.title}</h3>
                    <span className="ybi-badge blue">Level {course.level}</span>
                    <span className="ybi-badge muted">
                      {doneCount}/{lessons.length} {t.doneShort}
                    </span>
                  </div>
                  {course.description && <p className="ybi-course-desc">{course.description}</p>}
                </div>
                {lessons.length > 0 && (
                  <button
                    type="button"
                    className="ybi-btn ybi-btn-primary"
                    onClick={() => onStartLesson(course.id, startIndex)}
                  >
                    {doneCount > 0 && doneCount < lessons.length ? t.continueLearning : t.startLearning}
                  </button>
                )}
              </div>

              <ul className="ybi-lesson-list" style={{ marginTop: "0.75rem" }}>
                {lessons.map((lesson, idx) => {
                  const isDone = completedIds.includes(lesson.id);
                  return (
                    <li key={lesson.id} className={`ybi-lesson-item${isDone ? " done" : ""}`}>
                      <div className="ybi-lesson-meta">
                        <div className="ybi-lesson-head">
                          <strong>
                            {idx + 1}. {lesson.title}
                          </strong>
                          <span className="ybi-badge gold">+{lesson.xp_reward} XP</span>
                          {isDone && <span className="ybi-badge green">{t.doneShort}</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`ybi-btn ${isDone ? "ybi-btn-secondary" : "ybi-btn-primary"}`}
                        onClick={() => onStartLesson(course.id, idx)}
                      >
                        {isDone ? t.reopen : t.open}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })
      )}
    </section>
  );
}
