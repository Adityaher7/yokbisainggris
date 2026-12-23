import { useEffect, useRef, useState } from "react";
import { AuthCard } from "./components/AuthCard";
import { CourseList } from "./components/CourseList";
import { InvitationCard } from "./components/InvitationCard";
import { LeaderboardCard } from "./components/LeaderboardCard";
import { ProfileForm } from "./components/ProfileForm";
import {
  api,
  type AuthUser,
  type Course,
  type CreateInvitationPayload,
  type Invitation,
  type LeaderboardEntry,
  type Lesson,
  type ProgressSummary,
  type ValidateInvitationResponse,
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
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [latestInviteToken, setLatestInviteToken] = useState<string | null>(null);
  const [inviteValidation, setInviteValidation] = useState<ValidateInvitationResponse | null>(null);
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
      const [prog, prof, invs] = await Promise.all([
        api.getProgressSummary(),
        api.getProfile(),
        api.getInvitations(),
      ]);
      setProgress(prog);
      setDisplayName(prof.display_name ?? "");
      setLeaderboardOptIn(prof.leaderboard_opt_in);
      setInvitations(invs);
    } catch {
      setProgress(null);
      setInvitations([]);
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
        const [prog, prof, invs] = await Promise.all([
          api.getProgressSummary(),
          api.getProfile(),
          api.getInvitations(),
        ]);
        if (!active) return;
        setProgress(prog);
        setDisplayName(prof.display_name ?? "");
        setLeaderboardOptIn(prof.leaderboard_opt_in);
        setInvitations(invs);
      } catch {
        if (!active) return;
        setUser(null);
        setProgress(null);
        setInvitations([]);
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
      setInvitations([]);
      setLatestInviteToken(null);
      setInviteValidation(null);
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

  const handleCreateInvitation = async (payload: CreateInvitationPayload) => {
    setError(null);
    setNotice(null);
    setBusyAction("invite:create");
    try {
      const created = await api.createInvitation(payload);
      setLatestInviteToken(created.token);
      setInvitations((prev) => [created.invitation, ...prev]);
      showNotice("Undangan berhasil dibuat!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat undangan.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleValidateInvitation = async (token: string) => {
    setError(null);
    setNotice(null);
    setBusyAction("invite:validate");
    try {
      const res = await api.validateInvitation(token, user?.email_normalized);
      setInviteValidation(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memvalidasi token.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleRedeemInvitation = async (token: string) => {
    setError(null);
    setNotice(null);
    setBusyAction("invite:redeem");
    try {
      await api.redeemInvitation(token);
      showNotice("Undangan berhasil diredeem!");
      setInviteValidation(null);
      await loadUserData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal meredeem undangan.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    setError(null);
    setNotice(null);
    setBusyAction(`invite:revoke:${invitationId}`);
    try {
      const updated = await api.revokeInvitation(invitationId);
      setInvitations((prev) =>
        prev.map((inv) => (inv.id === updated.id ? updated : inv))
      );
      showNotice("Undangan berhasil dicabut.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mencabut undangan.");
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
        <AuthCard
          booting={booting}
          user={user}
          progress={progress}
          email={email}
          password={password}
          busyAction={busyAction}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onLogin={handleLogin}
          onLogout={handleLogout}
        />
        {!booting && user && (
          <ProfileForm
            displayName={displayName}
            leaderboardOptIn={leaderboardOptIn}
            busyAction={busyAction}
            onDisplayNameChange={setDisplayName}
            onLeaderboardOptInChange={setLeaderboardOptIn}
            onSubmit={handleSaveProfile}
          />
        )}
      </section>

      {!booting && user && (
        <InvitationCard
          invitations={invitations}
          latestToken={latestInviteToken}
          validationResult={inviteValidation}
          busyAction={busyAction}
          onCreate={handleCreateInvitation}
          onValidate={handleValidateInvitation}
          onRedeem={handleRedeemInvitation}
          onRevoke={handleRevokeInvitation}
        />
      )}

      <CourseList
        courses={courses}
        lessonsByCourse={lessonsByCourse}
        completedIds={completedIds}
        canComplete={Boolean(user)}
        busyAction={busyAction}
        onCompleteLesson={handleComplete}
      />

      <LeaderboardCard entries={leaderboard} />
    </main>
  );
}

export default App;
