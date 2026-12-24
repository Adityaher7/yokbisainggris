import { useState } from "react";
import type {
  CreateInvitationPayload,
  Invitation,
  ValidateInvitationResponse,
} from "../lib/api";
import { getStrings } from "../lib/i18n";

interface InvitationCardProps {
  invitations: Invitation[];
  latestToken: string | null;
  validationResult: ValidateInvitationResponse | null;
  busyAction: string | null;
  nativeModeEnabled?: boolean;
  onCreate: (payload: CreateInvitationPayload) => Promise<void>;
  onValidate: (token: string) => Promise<void>;
  onRedeem: (token: string) => Promise<void>;
  onRevoke: (invitationId: string) => Promise<void>;
}

export function InvitationCard({
  invitations,
  latestToken,
  validationResult,
  busyAction,
  nativeModeEnabled = false,
  onCreate,
  onValidate,
  onRedeem,
  onRevoke,
}: InvitationCardProps) {
  const t = getStrings(nativeModeEnabled);
  const [intendedEmail, setIntendedEmail] = useState("");
  const [maxUses, setMaxUses] = useState(1);
  const [expiresInHours, setExpiresInHours] = useState(72);
  const [tokenInput, setTokenInput] = useState("");
  const [now] = useState(() => Date.now());

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreate({
      intended_email: intendedEmail.trim() || null,
      role_ceiling: "learner",
      expires_in_hours: expiresInHours,
      max_uses: maxUses,
    });
    setIntendedEmail("");
  };

  const handleCopyToken = async () => {
    if (latestToken && typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(latestToken);
    }
  };

  return (
    <section className="ybi-card">
      <h2 className="ybi-card-title">
        <span>{t.invTitle}</span>
        <span className="ybi-badge purple">
          {invitations.length} {t.invTotal}
        </span>
      </h2>

      <form onSubmit={handleCreateSubmit} className="ybi-row" style={{ marginBottom: "1rem" }}>
        <input
          className="ybi-input grow"
          type="email"
          value={intendedEmail}
          onChange={(e) => setIntendedEmail(e.target.value)}
          placeholder={t.invEmailPlaceholder}
          disabled={busyAction !== null}
        />
        <label className="ybi-row" style={{ gap: "0.35rem", fontSize: "0.88rem", fontWeight: 600 }}>
          Max:
          <input
            className="ybi-input sm"
            type="number"
            min={1}
            max={100}
            value={maxUses}
            onChange={(e) => setMaxUses(Number(e.target.value) || 1)}
            disabled={busyAction !== null}
          />
        </label>
        <label className="ybi-row" style={{ gap: "0.35rem", fontSize: "0.88rem", fontWeight: 600 }}>
          {t.invHoursLabel}
          <input
            className="ybi-input sm"
            type="number"
            min={1}
            max={720}
            value={expiresInHours}
            onChange={(e) => setExpiresInHours(Number(e.target.value) || 72)}
            disabled={busyAction !== null}
          />
        </label>
        <button className="ybi-btn ybi-btn-primary" type="submit" disabled={busyAction !== null}>
          {busyAction === "invite:create" ? t.invCreating : t.invCreateBtn}
        </button>
      </form>

      {latestToken && (
        <div className="ybi-token-box">
          <p style={{ margin: "0 0 0.45rem", fontWeight: 700, fontSize: "0.9rem" }}>
            {t.invNewTokenNotice}
          </p>
          <div className="ybi-row">
            <code className="ybi-token-code">{latestToken}</code>
            <button className="ybi-btn ybi-btn-secondary" type="button" onClick={handleCopyToken}>
              {t.invCopyToken}
            </button>
          </div>
        </div>
      )}

      <div className="ybi-divider">
        <div className="ybi-row">
          <input
            className="ybi-input grow"
            type="text"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder={t.invTokenPlaceholder}
            disabled={busyAction !== null}
          />
          <button
            className="ybi-btn ybi-btn-secondary"
            type="button"
            disabled={busyAction !== null || tokenInput.trim().length < 10}
            onClick={() => void onValidate(tokenInput.trim())}
          >
            {busyAction === "invite:validate" ? t.invChecking : t.invCheckBtn}
          </button>
          <button
            className="ybi-btn ybi-btn-success"
            type="button"
            disabled={busyAction !== null || tokenInput.trim().length < 10}
            onClick={() => void onRedeem(tokenInput.trim())}
          >
            {busyAction === "invite:redeem" ? t.invRedeeming : t.invRedeemBtn}
          </button>
        </div>

        {validationResult && (
          <p style={{ margin: "0.75rem 0 0", fontSize: "0.9rem" }}>
            {t.invTokenStatus}{" "}
            <span className={`ybi-badge ${validationResult.valid ? "green" : "red"}`}>
              {validationResult.valid ? t.invValid : t.invInvalid}
            </span>
            {validationResult.valid && (
              <span className="ybi-muted" style={{ marginLeft: "0.5rem" }}>
                {t.invRemainingUses(validationResult.role_ceiling ?? "-", validationResult.remaining_uses ?? 0)}
              </span>
            )}
          </p>
        )}
      </div>

      <div className="ybi-divider">
        <h3 style={{ margin: "0 0 0.75rem", fontSize: "1rem", fontWeight: 800 }}>
          {t.invMyInvitations}
        </h3>
        {invitations.length === 0 ? (
          <p className="ybi-muted">{t.invEmpty}</p>
        ) : (
          <ul className="ybi-invite-list">
            {invitations.map((inv) => {
              const isRevoked = inv.revoked_at !== null;
              const isExpired = new Date(inv.expires_at).getTime() <= now;
              const isExhausted = inv.use_count >= inv.max_uses;
              const isActive = !isRevoked && !isExpired && !isExhausted;
              const statusLabel = isRevoked
                ? t.invStatusRevoked
                : isExpired
                  ? t.invStatusExpired
                  : isExhausted
                    ? t.invStatusExhausted
                    : t.invStatusActive;
              const badgeTone = isActive ? "green" : isRevoked ? "red" : "muted";

              return (
                <li key={inv.id} className="ybi-invite-item">
                  <div>
                    <div className="ybi-row" style={{ gap: "0.45rem" }}>
                      <strong>{inv.intended_email ?? t.invPublic}</strong>
                      <span className={`ybi-badge ${badgeTone}`}>{statusLabel}</span>
                    </div>
                    <p className="ybi-muted" style={{ fontSize: "0.84rem", marginTop: "0.2rem" }}>
                      {t.invUsed(inv.use_count, inv.max_uses)} · role <code>{inv.role_ceiling}</code>
                    </p>
                  </div>
                  {isActive && (
                    <button
                      className="ybi-btn ybi-btn-danger"
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => void onRevoke(inv.id)}
                    >
                      {busyAction === `invite:revoke:${inv.id}` ? t.invRevoking : t.invRevokeBtn}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
