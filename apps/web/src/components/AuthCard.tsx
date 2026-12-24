import { useState } from "react";
import type { AuthUser, ProgressSummary } from "../lib/api";
import { getStrings } from "../lib/i18n";

interface AuthCardProps {
  booting: boolean;
  user: AuthUser | null;
  progress: ProgressSummary | null;
  email: string;
  password: string;
  busyAction: string | null;
  nativeModeEnabled?: boolean;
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
  nativeModeEnabled = false,
  onEmailChange,
  onPasswordChange,
  onLogin,
  onRegister,
  onLogout,
}: AuthCardProps) {
  const t = getStrings(nativeModeEnabled);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [registerName, setRegisterName] = useState("");

  if (booting) {
    return <p className="ybi-muted">{t.authCheckingSession}</p>;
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
              {t.authTabLogin}
            </button>
            <button
              type="button"
              className={`ybi-btn ${isRegister ? "ybi-btn-primary" : "ybi-btn-secondary"}`}
              style={{ flex: 1 }}
              onClick={() => setMode("register")}
              disabled={busyAction !== null}
            >
              {t.authTabRegister}
            </button>
          </div>
        )}

        <h2 className="ybi-card-title">
          {isRegister ? t.authTitleRegister : t.authTitleLogin}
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
              placeholder={t.displayNamePlaceholder}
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
              ? t.authRegistering
              : busyAction === "login"
                ? t.authLoggingIn
                : isRegister
                  ? t.authRegisterBtn
                  : t.authLoginBtn}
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
            {t.lbLessonsCompleted(progress.completed_lessons)} · <strong>{progress.total_xp} XP</strong>
          </p>
        )}
      </div>
      <button
        className="ybi-btn ybi-btn-secondary"
        type="button"
        onClick={onLogout}
        disabled={busyAction !== null}
      >
        {busyAction === "logout" ? t.authLoggingOut : t.authLogoutBtn}
      </button>
    </div>
  );
}
