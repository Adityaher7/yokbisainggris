import type { AuthUser, ProgressSummary } from "../lib/api";

interface AuthCardProps {
  booting: boolean;
  user: AuthUser | null;
  progress: ProgressSummary | null;
  email: string;
  password: string;
  busyAction: string | null;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: (e: React.FormEvent) => void;
  onLogout: () => void;
}

export function AuthCard({
  booting,
  user,
  progress,
  email,
  password,
  busyAction,
  onEmailChange,
  onPasswordChange,
  onLogin,
  onLogout,
}: AuthCardProps) {
  if (booting) {
    return <p className="ybi-muted">Memeriksa sesi...</p>;
  }

  if (!user) {
    return (
      <div>
        <h2 className="ybi-card-title">Masuk ke Akun</h2>
        <form onSubmit={onLogin} className="ybi-form-stack" autoComplete="on">
          <input
            className="ybi-input"
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="Email"
            disabled={busyAction !== null}
            required
          />
          <input
            className="ybi-input"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="Password"
            disabled={busyAction !== null}
            required
          />
          <button
            className="ybi-btn ybi-btn-primary full"
            type="submit"
            disabled={busyAction !== null}
          >
            {busyAction === "login" ? "Masuk..." : "Login"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="ybi-row-between">
      <div>
        <span className="ybi-badge blue">{user.status.toUpperCase()}</span>
        <p style={{ margin: "0.45rem 0 0.2rem", fontWeight: 700 }}>{user.email_normalized}</p>
        {progress && (
          <p className="ybi-muted">
            {progress.completed_lessons} lesson selesai · <strong>{progress.total_xp} XP</strong>
          </p>
        )}
      </div>
      <button
        className="ybi-btn ybi-btn-secondary"
        type="button"
        onClick={onLogout}
        disabled={busyAction !== null}
      >
        {busyAction === "logout" ? "Logging out..." : "Logout"}
      </button>
    </div>
  );
}
