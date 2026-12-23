import { useState } from "react";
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
  onRegister?: (e: React.FormEvent, displayName: string) => void;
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
  onRegister,
  onLogout,
}: AuthCardProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [registerName, setRegisterName] = useState("");

  if (booting) {
    return <p className="ybi-muted">Memeriksa sesi...</p>;
  }

  if (!user) {
    const isRegister = mode === "register" && Boolean(onRegister);

    const handleSubmit = (e: React.FormEvent) => {
      if (isRegister && onRegister) {
        onRegister(e, registerName);
      } else {
        onLogin(e);
      }
    };

    return (
      <div>
        {onRegister && (
          <div className="ybi-row" style={{ marginBottom: "1rem" }}>
            <button
              type="button"
              className={`ybi-btn ${!isRegister ? "ybi-btn-primary" : "ybi-btn-secondary"}`}
              style={{ flex: 1 }}
              onClick={() => setMode("login")}
              disabled={busyAction !== null}
            >
              Masuk
            </button>
            <button
              type="button"
              className={`ybi-btn ${isRegister ? "ybi-btn-primary" : "ybi-btn-secondary"}`}
              style={{ flex: 1 }}
              onClick={() => setMode("register")}
              disabled={busyAction !== null}
            >
              Daftar
            </button>
          </div>
        )}

        <h2 className="ybi-card-title">
          {isRegister ? "Buat Akun Baru" : "Masuk ke Akun"}
        </h2>

        <form onSubmit={handleSubmit} className="ybi-form-stack" autoComplete="on">
          {isRegister && (
            <input
              className="ybi-input"
              name="display_name"
              type="text"
              autoComplete="name"
              value={registerName}
              onChange={(e) => setRegisterName(e.target.value)}
              placeholder="Nama Tampilan"
              disabled={busyAction !== null}
              required
            />
          )}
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
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="Password"
            minLength={isRegister ? 8 : undefined}
            disabled={busyAction !== null}
            required
          />
          <button
            className="ybi-btn ybi-btn-primary full"
            type="submit"
            disabled={busyAction !== null}
          >
            {busyAction === "register"
              ? "Mendaftar..."
              : busyAction === "login"
                ? "Masuk..."
                : isRegister
                  ? "Daftar & Masuk"
                  : "Login"}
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
