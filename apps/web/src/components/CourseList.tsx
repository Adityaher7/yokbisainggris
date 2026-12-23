import type { Course, Lesson } from "../lib/api";

interface CourseListProps {
  courses: Course[];
  lessonsByCourse: Record<string, Lesson[]>;
  completedIds: string[];
  onStartLesson: (courseId: string, lessonIndex: number) => void;
}

export function CourseList({
  courses,
  lessonsByCourse,
  completedIds,
  onStartLesson,
}: CourseListProps) {
  return (
    <section>
      <h2 className="ybi-card-title" style={{ paddingLeft: "0.25rem" }}>
        <span>Pilih Course</span>
        <span className="ybi-badge blue">{courses.length} Course</span>
      </h2>
      {courses.length === 0 ? (
        <div className="ybi-card">
          <p className="ybi-muted">Memuat courses...</p>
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
                      {doneCount}/{lessons.length} Selesai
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
                    {doneCount > 0 && doneCount < lessons.length ? "Lanjut Belajar →" : "Mulai Belajar →"}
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
                          {isDone && <span className="ybi-badge green">Selesai</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`ybi-btn ${isDone ? "ybi-btn-secondary" : "ybi-btn-primary"}`}
                        onClick={() => onStartLesson(course.id, idx)}
                      >
                        {isDone ? "Buka Ulang" : "Buka"}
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
