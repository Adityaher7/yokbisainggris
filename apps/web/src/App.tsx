import { useEffect, useRef, useState } from "react";
import { AuthCard } from "./components/AuthCard";
import { CourseList } from "./components/CourseList";
import { LifeModeCard } from "./components/LifeModeCard";
import { CatCompanionCard } from "./components/CatCompanionCard";
import { InvitationCard } from "./components/InvitationCard";
import { LeaderboardCard } from "./components/LeaderboardCard";
import { LessonPlayer } from "./components/LessonPlayer";
import { ProfileForm } from "./components/ProfileForm";
import { getStrings } from "./lib/i18n";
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

type ActiveTab = "learn" | "leaderboard" | "invitations" | "profile";

interface ActiveLessonSession {
  courseId: string;
  lessonIndex: number;
}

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
  const [activeTab, setActiveTab] = useState<ActiveTab>("learn");
  const [lessonSession, setLessonSession] = useState<ActiveLessonSession | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [booting, setBooting] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [nativeModeEnabled, setNativeModeEnabled] = useState(false);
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
      setNativeModeEnabled(prof.native_mode_enabled);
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
        setNativeModeEnabled(prof.native_mode_enabled);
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

  const handleRegister = async (e: React.FormEvent, name: string) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusyAction("register");
    try {
      const res = await api.register(email, password, name.trim());
      setUser(res.user);
      setActiveTab("learn");
      showNotice("Akun berhasil dibuat!");
      await Promise.all([loadUserData(), loadPublicData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registrasi gagal.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusyAction("login");
    try {
      const res = await api.login(email, password);
      setUser(res.user);
      setActiveTab("learn");
      showNotice("Berhasil login!");
      await Promise.all([loadUserData(), loadPublicData()]);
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
      setLessonSession(null);
    } finally {
      setUser(null);
      setProgress(null);
      setDisplayName("");
      setNativeModeEnabled(false);
      setLeaderboardOptIn(false);
      setInvitations([]);
      setLatestInviteToken(null);
      setInviteValidation(null);
      setActiveTab("learn");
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
        native_mode_enabled: nativeModeEnabled,
        leaderboard_opt_in: leaderboardOptIn,
      });
      showNotice(getStrings(nativeModeEnabled).profileUpdatedNotice);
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

  const handleCompleteAndNext = async (lessonId: string) => {
    setError(null);
    setNotice(null);
    setBusyAction(`lesson:${lessonId}`);
    try {
      await api.completeLesson(lessonId, 100);
      markLessonCompleted(lessonId);
      showNotice("Lesson selesai! +XP ditambahkan.");
      await Promise.all([loadUserData(), loadPublicData()]);
      setLessonSession((prev) =>
        prev ? { ...prev, lessonIndex: prev.lessonIndex + 1 } : null
      );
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

  if (booting) {
    return (
      <main className="ybi-auth-gate">
        <section className="ybi-card" style={{ textAlign: "center" }}>
          <p className="ybi-muted">Memeriksa sesi...</p>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="ybi-auth-gate">
        <div className="ybi-auth-box">
          <div className="ybi-auth-hero">
            <div className="ybi-logo">YBI</div>
            <h1 className="ybi-title">yokbisainggris</h1>
            <p className="ybi-muted">Masuk dulu untuk mulai belajar dan kumpulkan XP.</p>
          </div>

          {error && (
            <div role="alert" className="ybi-banner error">
              <strong>Error:</strong> {error}
            </div>
          )}

          <section className="ybi-card">
            <AuthCard
                  nativeModeEnabled={nativeModeEnabled}
              booting={false}
              user={null}
              progress={null}
              email={email}
              password={password}
              busyAction={busyAction}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onLogout={handleLogout}
            />
          </section>
        </div>
      </main>
    );
  }

  const activeCourse = lessonSession
    ? courses.find((c) => c.id === lessonSession.courseId) ?? null
    : null;

  const pageTitle = lessonSession
    ? activeCourse?.title ?? "Belajar"
    : activeTab === "learn"
      ? "Belajar"
      : activeTab === "leaderboard"
        ? "Leaderboard"
        : activeTab === "invitations"
          ? "Undangan"
          : "Akun & Profil";

  return (
    <div className="ybi-app">
      <aside className="ybi-sidebar">
        <div className="ybi-brand">
          <div className="ybi-logo">YBI</div>
          <h1 className="ybi-title">yokbisainggris</h1>
        </div>

        <nav className="ybi-nav" aria-label="Navigasi utama">
          <button
            type="button"
            className={`ybi-nav-btn${activeTab === "learn" && !lessonSession ? " active" : ""}`}
            onClick={() => {
              setLessonSession(null);
              setActiveTab("learn");
            }}
          >
            Belajar
          </button>
          <button
            type="button"
            className={`ybi-nav-btn${activeTab === "leaderboard" && !lessonSession ? " active" : ""}`}
            onClick={() => {
              setLessonSession(null);
              setActiveTab("leaderboard");
            }}
          >
            Leaderboard
          </button>
          <button
            type="button"
            className={`ybi-nav-btn${activeTab === "invitations" && !lessonSession ? " active" : ""}`}
            onClick={() => {
              setLessonSession(null);
              setActiveTab("invitations");
            }}
          >
            Undangan
          </button>
          <button
            type="button"
            className={`ybi-nav-btn${activeTab === "profile" && !lessonSession ? " active" : ""}`}
            onClick={() => {
              setLessonSession(null);
              setActiveTab("profile");
            }}
          >
            {getStrings(nativeModeEnabled).navProfile}
          </button>
        </nav>

        <div className="ybi-sidebar-footer">
          <p className="ybi-muted" style={{ fontSize: "0.82rem", wordBreak: "break-all" }}>
            {user.email_normalized}
          </p>
          <button
            type="button"
            className="ybi-btn ybi-btn-secondary full"
            onClick={handleLogout}
            disabled={busyAction !== null}
          >
            {busyAction === "logout" ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <main className="ybi-main">
        <header className="ybi-topbar">
          <div>
            <h2 className="ybi-topbar-title">{pageTitle}</h2>
            <p className="ybi-topbar-sub">Belajar bahasa Inggris seru, terarah, dan terukur.</p>
          </div>
          {progress && (
            <div className="ybi-stats">
              <span className="ybi-stat-pill xp">{progress.total_xp} XP</span>
              <span className="ybi-stat-pill">{progress.completed_lessons} Lesson</span>
            </div>
          )}
        </header>

        {error && (
          <div role="alert" className="ybi-banner error">
            <strong>Error:</strong> {error}
          </div>
        )}

        {notice && (
          <div role="status" className="ybi-banner notice">
            {notice}
          </div>
        )}

        {lessonSession && activeCourse ? (
          <LessonPlayer
              nativeModeEnabled={nativeModeEnabled}
            course={activeCourse}
            lessons={lessonsByCourse[activeCourse.id] ?? []}
            currentIndex={lessonSession.lessonIndex}
            completedIds={completedIds}
            canComplete={true}
            busyAction={busyAction}
            onBack={() => setLessonSession(null)}
            onSelectIndex={(idx) =>
              setLessonSession((prev) => (prev ? { ...prev, lessonIndex: idx } : null))
            }
            onCompleteAndNext={handleCompleteAndNext}
          />
        ) : (
          <>
            {activeTab === "learn" && (
              <>
              <CatCompanionCard totalXp={progress?.total_xp ?? 0} completedLessons={progress?.completed_lessons ?? 0} nativeModeEnabled={nativeModeEnabled} />
              <LifeModeCard nativeModeEnabled={nativeModeEnabled} />
              <CourseList
                nativeModeEnabled={nativeModeEnabled}
                courses={courses}
                lessonsByCourse={lessonsByCourse}
                completedIds={completedIds}
                onStartLesson={(courseId, lessonIndex) =>
                  setLessonSession({ courseId, lessonIndex })
                }
              />
            </>
            )}

            {activeTab === "leaderboard" && <LeaderboardCard
                nativeModeEnabled={nativeModeEnabled} entries={leaderboard} />}

            {activeTab === "invitations" && (
              <InvitationCard
                nativeModeEnabled={nativeModeEnabled}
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

            {activeTab === "profile" && (
              <section className="ybi-card">
                <AuthCard
                  nativeModeEnabled={nativeModeEnabled}
                  booting={false}
                  user={user}
                  progress={progress}
                  email={email}
                  password={password}
                  busyAction={busyAction}
                  onEmailChange={setEmail}
                  onPasswordChange={setPassword}
                  onLogin={handleLogin}
              onRegister={handleRegister}
                  onLogout={handleLogout}
                />
                <ProfileForm
                  displayName={displayName}
                  nativeModeEnabled={nativeModeEnabled}
                  leaderboardOptIn={leaderboardOptIn}
                  busyAction={busyAction}
                  onDisplayNameChange={setDisplayName}
                  onNativeModeEnabledChange={setNativeModeEnabled}
                  onLeaderboardOptInChange={setLeaderboardOptIn}
                  onSubmit={handleSaveProfile}
                />
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;


