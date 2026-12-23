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
    return <p style={{ margin: 0 }}>Memeriksa sesi...</p>;
  }

  if (!user) {
    return (
      <form onSubmit={onLogin} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <input
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="Email"
          disabled={busyAction !== null}
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          placeholder="Password"
          disabled={busyAction !== null}
          required
        />
        <button type="submit" disabled={busyAction !== null}>
          {busyAction === "login" ? "Masuk..." : "Login"}
        </button>
      </form>
    );
  }

  return (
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
      <button onClick={onLogout} disabled={busyAction !== null}>
        {busyAction === "logout" ? "Logging out..." : "Logout"}
      </button>
    </div>
  );
}
