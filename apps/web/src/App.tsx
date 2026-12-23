import { useEffect, useState } from "react";
import {
  api,
  type AuthUser,
  type Course,
  type LeaderboardEntry,
  type Lesson,
  type ProgressSummary,
} from "./lib/api";
import "./App.css";

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [email, setEmail] = useState("user1234@gmail.com");
  const [password, setPassword] = useState("user1234");
  const [displayName, setDisplayName] = useState("");
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessonsByCourse, setLessonsByCourse] = useState<Record<string, Lesson[]>>({});
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
    void loadPublicData();
    api
      .getMe()
      .then((me) => {
        setUser(me);
        return loadUserData();
      })
      .catch(() => setUser(null));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await api.login(email, password);
      setUser(res.user);
      setNotice("Berhasil login!");
      await loadUserData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal.");
    }
  };

  const handleLogout = async () => {
    setError(null);
    setNotice(null);
    try {
      await api.logout();
    } finally {
      setUser(null);
      setProgress(null);
      setDisplayName("");
      setLeaderboardOptIn(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.updateProfile({
        display_name: displayName.trim(),
        leaderboard_opt_in: leaderboardOptIn,
      });
      setNotice("Profil berhasil diperbarui!");
      await loadPublicData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui profil.");
    }
  };

  const handleComplete = async (lessonId: string) => {
    setError(null);
    setNotice(null);
    try {
      await api.completeLesson(lessonId, 100);
      setNotice("Lesson selesai! Score: 100");
      await Promise.all([loadUserData(), loadPublicData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyelesaikan lesson.");
    }
  };

  return (
    <main style={{ maxWidth: 800, margin: "0 auto", padding: "2rem", textAlign: "left" }}>
      <h1>yokbisainggris</h1>

      {error && <p style={{ color: "#ff6b6b" }}>Error: {error}</p>}
      {notice && <p style={{ color: "#51cf66" }}>{notice}</p>}

      <section style={{ marginBottom: "2rem", padding: "1rem", border: "1px solid #444", borderRadius: 8 }}>
        {user ? (
          <div>
            <p>
              Login sebagai: <strong>{user.email_normalized}</strong> ({user.status})
            </p>
            {progress && (
              <p>
                Progress: <strong>{progress.completed_lessons} lesson selesai</strong> ·{" "}
                <strong>{progress.total_xp} XP</strong>
              </p>
            )}
            <form
              onSubmit={handleSaveProfile}
              style={{
                display: "flex",
                gap: "0.75rem",
                flexWrap: "wrap",
                alignItems: "center",
                margin: "1rem 0",
                paddingTop: "1rem",
                borderTop: "1px solid #444",
              }}
            >
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nama tampilan"
                required
              />
              <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <input
                  type="checkbox"
                  checked={leaderboardOptIn}
                  onChange={(e) => setLeaderboardOptIn(e.target.checked)}
                />
                Tampil di leaderboard
              </label>
              <button type="submit">Simpan Profil</button>
            </form>
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <form onSubmit={handleLogin} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
            <button type="submit">Login</button>
          </form>
        )}
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2>Courses & Lessons</h2>
        {courses.map((course) => (
          <div
            key={course.id}
            style={{ marginBottom: "1rem", padding: "1rem", border: "1px solid #444", borderRadius: 8 }}
          >
            <h3 style={{ marginTop: 0 }}>
              {course.title} <small>({course.level})</small>
            </h3>
            <p>{course.description}</p>
            <ul>
              {(lessonsByCourse[course.id] ?? []).map((lesson) => (
                <li key={lesson.id} style={{ marginBottom: "0.5rem" }}>
                  <strong>{lesson.title}</strong> ({lesson.xp_reward} XP) — {lesson.content}{" "}
                  {user && (
                    <button onClick={() => handleComplete(lesson.id)} style={{ marginLeft: "0.5rem" }}>
                      Selesaikan
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>Leaderboard</h2>
        {leaderboard.length === 0 ? (
          <p>Belum ada data leaderboard.</p>
        ) : (
          <ol>
            {leaderboard.map((entry) => (
              <li key={entry.user_id}>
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
