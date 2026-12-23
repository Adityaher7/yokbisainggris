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
    <section style={{ marginBottom: "2rem" }}>
      <h2>Courses &amp; Lessons</h2>
      {courses.length === 0 ? (
        <p>Memuat courses...</p>
      ) : (
        courses.map((course) => (
          <div
            key={course.id}
            style={{ marginBottom: "1rem", padding: "1.25rem", border: "1px solid #444", borderRadius: 10 }}
          >
            <h3 style={{ marginTop: 0 }}>
              {course.title} <small>({course.level})</small>
            </h3>
            <p>{course.description}</p>
            <ul style={{ paddingLeft: "1.25rem", marginBottom: 0 }}>
              {(lessonsByCourse[course.id] ?? []).map((lesson) => {
                const isDone = completedIds.includes(lesson.id);
                const isSaving = busyAction === `lesson:${lesson.id}`;
                return (
                  <li key={lesson.id} style={{ marginBottom: "0.65rem" }}>
                    <strong>{lesson.title}</strong> ({lesson.xp_reward} XP) — {lesson.content}{" "}
                    {isDone && (
                      <span
                        style={{
                          marginLeft: "0.4rem",
                          padding: "0.1rem 0.45rem",
                          borderRadius: 6,
                          fontSize: "0.85em",
                          backgroundColor: "#ebfbee",
                          color: "#2b8a3e",
                        }}
                      >
                        Selesai
                      </span>
                    )}
                    {canComplete && (
                      <button
                        onClick={() => onCompleteLesson(lesson.id)}
                        disabled={busyAction !== null}
                        style={{ marginLeft: "0.5rem" }}
                      >
                        {isSaving ? "Menyimpan..." : isDone ? "Ulangi (Score 100)" : "Selesaikan"}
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
