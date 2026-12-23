import { useEffect, useRef, useState } from "react";
import {
  api,
  type AuthUser,
  type Course,
  type LeaderboardEntry,
  type Lesson,
  type ProgressSummary,
} from "./lib/api";
import "./App.css";

const COMPLETED_LESSONS_KEY = "ybi_completed_lessons";

function readCompletedLessons(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(COMPLETED_LESSONS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [booting, setBooting] = useState(true);
  const [email, setEmail] = useState("user1234@gmail.com");
  const [password, setPassword] = useState("user1234");
  const [displayName, setDisplayName] = useState("");
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessonsByCourse, setLessonsByCourse] = useState<Record<string, Lesson[]>>({});
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>(() => readCompletedLessons());
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = (message: string) => {
    setNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 4000);
  };

  const markLessonCompleted = (lessonId: string) => {
    setCompletedIds((prev) => {
      if (prev.includes(lessonId)) return prev;
      const next = [...prev, lessonId];
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(COMPLETED_LESSONS_KEY, JSON.stringify(next));
      }
      return next;
    });
  };

  const loadPublicData = async () => {
    try {
      const [c, lb] = await Promise.all([api.getCourses(), api.getLeaderboard()]);
      setCourses(c);
      setLeaderboard(lb);
      const lessonEntries = await Promise.all(
        c.map(async (course) => [course.id, await api.getLessons(course.id)] as const)
      );
      setLessonsByCourse(Object.fromEntries(lessonEntries));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    }
  };

  const loadUserData = async () => {
    try {
      const [prog, prof] = await Promise.all([
        api.getProgressSummary(),
        api.getProfile(),
      ]);
      setProgress(prog);
      setDisplayName(prof.display_name ?? "");
      setLeaderboardOptIn(prof.leaderboard_opt_in);
    } catch {
      setProgress(null);
    }
  };

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const [c, lb] = await Promise.all([api.getCourses(), api.getLeaderboard()]);
        if (!active) return;
        setCourses(c);
        setLeaderboard(lb);
        const lessonEntries = await Promise.all(
          c.map(async (course) => [course.id, await api.getLessons(course.id)] as const)
        );
        if (!active) return;
        setLessonsByCourse(Object.fromEntries(lessonEntries));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat data.");
      }

      try {
        const me = await api.getMe();
        if (!active) return;
        setUser(me);
        const [prog, prof] = await Promise.all([
          api.getProgressSummary(),
          api.getProfile(),
        ]);
        if (!active) return;
        setProgress(prog);
        setDisplayName(prof.display_name ?? "");
        setLeaderboardOptIn(prof.leaderboard_opt_in);
      } catch {
        if (!active) return;
        setUser(null);
        setProgress(null);
      } finally {
        if (active) setBooting(false);
      }
    }

    void bootstrap();

    return () => {
      active = false;
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusyAction("login");
    try {
      const res = await api.login(email, password);
      setUser(res.user);
      showNotice("Berhasil login!");
      await loadUserData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleLogout = async () => {
    setError(null);
    setNotice(null);
    setBusyAction("logout");
    try {
      await api.logout();
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(COMPLETED_LESSONS_KEY);
      }
      setCompletedIds([]);
    } finally {
      setUser(null);
      setProgress(null);
      setDisplayName("");
      setLeaderboardOptIn(false);
      setBusyAction(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusyAction("profile");
    try {
      await api.updateProfile({
        display_name: displayName.trim(),
        leaderboard_opt_in: leaderboardOptIn,
      });
      showNotice("Profil berhasil diperbarui!");
      await loadPublicData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal memperbarui profil.";
      setError(
        msg.includes("403")
          ? `${msg} - silakan Logout lalu Login ulang untuk menyegarkan CSRF token.`
          : msg
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleComplete = async (lessonId: string) => {
    setError(null);
    setNotice(null);
    setBusyAction(`lesson:${lessonId}`);
    try {
      await api.completeLesson(lessonId, 100);
      markLessonCompleted(lessonId);
      showNotice("Lesson selesai! Score: 100");
      await Promise.all([loadUserData(), loadPublicData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyelesaikan lesson.");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <main style={{ maxWidth: 840, margin: "0 auto", padding: "2rem", textAlign: "left" }}>
      <header style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ marginBottom: "0.25rem" }}>yokbisainggris</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>
          Dashboard pembelajaran terintegrasi dengan sesi cookie &amp; proteksi CSRF.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          style={{
            marginBottom: "1rem",
            padding: "0.75rem 1rem",
            border: "1px solid #ff6b6b",
            borderRadius: 8,
            color: "#ff6b6b",
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          style={{
            marginBottom: "1rem",
            padding: "0.75rem 1rem",
            border: "1px solid #51cf66",
            borderRadius: 8,
            color: "#2b8a3e",
            backgroundColor: "#ebfbee",
          }}
        >
          {notice}
        </div>
      )}

      <section style={{ marginBottom: "2rem", padding: "1.25rem", border: "1px solid #444", borderRadius: 10 }}>
        {booting ? (
          <p style={{ margin: 0 }}>Memeriksa sesi...</p>
        ) : user ? (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              <div>
                <p style={{ margin: "0 0 0.35rem" }}>
                  Login sebagai: <strong>{user.email_normalized}</strong> ({user.status})
                </p>
                {progress && (
                  <p style={{ margin: 0 }}>
                    Progress: <strong>{progress.completed_lessons} lesson selesai</strong> ·{" "}
                    <strong>{progress.total_xp} XP</strong>
                  </p>
                )}
              </div>
              <button onClick={handleLogout} disabled={busyAction !== null}>
                {busyAction === "logout" ? "Logging out..." : "Logout"}
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              style={{
                display: "flex",
                gap: "0.75rem",
                flexWrap: "wrap",
                alignItems: "center",
                marginTop: "1rem",
                paddingTop: "1rem",
                borderTop: "1px solid #444",
              }}
            >
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nama tampilan"
                disabled={busyAction !== null}
                required
              />
              <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <input
                  type="checkbox"
                  checked={leaderboardOptIn}
                  onChange={(e) => setLeaderboardOptIn(e.target.checked)}
                  disabled={busyAction !== null}
                />
                Tampil di leaderboard
              </label>
              <button type="submit" disabled={busyAction !== null}>
                {busyAction === "profile" ? "Menyimpan..." : "Simpan Profil"}
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleLogin} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              disabled={busyAction !== null}
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              disabled={busyAction !== null}
              required
            />
            <button type="submit" disabled={busyAction !== null}>
              {busyAction === "login" ? "Masuk..." : "Login"}
            </button>
          </form>
        )}
      </section>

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
                      {user && (
                        <button
                          onClick={() => handleComplete(lesson.id)}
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

      <section style={{ padding: "1.25rem", border: "1px solid #444", borderRadius: 10 }}>
        <h2 style={{ marginTop: 0 }}>Leaderboard</h2>
        {leaderboard.length === 0 ? (
          <p style={{ marginBottom: 0 }}>Belum ada data leaderboard.</p>
        ) : (
          <ol style={{ marginBottom: 0 }}>
            {leaderboard.map((entry) => (
              <li key={entry.user_id} style={{ marginBottom: "0.35rem" }}>
                <strong>{entry.display_name}</strong> — {entry.total_xp} XP ({entry.completed_lessons} lesson)
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}

export default App;
