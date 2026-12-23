import { useState } from "react";
import type {
  CreateInvitationPayload,
  Invitation,
  ValidateInvitationResponse,
} from "../lib/api";

interface InvitationCardProps {
  invitations: Invitation[];
  latestToken: string | null;
  validationResult: ValidateInvitationResponse | null;
  busyAction: string | null;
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
  onCreate,
  onValidate,
  onRedeem,
  onRevoke,
}: InvitationCardProps) {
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
    <section style={{ marginBottom: "2rem", padding: "1.25rem", border: "1px solid #444", borderRadius: 10 }}>
      <h2 style={{ marginTop: 0 }}>Invitations</h2>

      <form
        onSubmit={handleCreateSubmit}
        style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center", marginBottom: "1rem" }}
      >
        <input
          type="email"
          value={intendedEmail}
          onChange={(e) => setIntendedEmail(e.target.value)}
          placeholder="Email tujuan (opsional)"
          disabled={busyAction !== null}
        />
        <label style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          Max uses:
          <input
            type="number"
            min={1}
            max={100}
            value={maxUses}
            onChange={(e) => setMaxUses(Number(e.target.value) || 1)}
            disabled={busyAction !== null}
            style={{ width: 64 }}
          />
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          Berlaku (jam):
          <input
            type="number"
            min={1}
            max={720}
            value={expiresInHours}
            onChange={(e) => setExpiresInHours(Number(e.target.value) || 72)}
            disabled={busyAction !== null}
            style={{ width: 72 }}
          />
        </label>
        <button type="submit" disabled={busyAction !== null}>
          {busyAction === "invite:create" ? "Membuat..." : "Buat Undangan"}
        </button>
      </form>

      {latestToken && (
        <div
          style={{
            marginBottom: "1rem",
            padding: "0.75rem 1rem",
            border: "1px solid #51cf66",
            borderRadius: 8,
            backgroundColor: "#ebfbee",
            color: "#2b8a3e",
          }}
        >
          <p style={{ margin: "0 0 0.4rem" }}>
            <strong>Token baru (hanya tampil sekali):</strong>
          </p>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
            <code style={{ wordBreak: "break-all" }}>{latestToken}</code>
            <button type="button" onClick={handleCopyToken}>
              Salin Token
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "1rem",
          paddingTop: "1rem",
          borderTop: "1px solid #444",
        }}
      >
        <input
          type="text"
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Masukkan token undangan"
          disabled={busyAction !== null}
          style={{ minWidth: 260 }}
        />
        <button
          type="button"
          disabled={busyAction !== null || tokenInput.trim().length < 10}
          onClick={() => void onValidate(tokenInput.trim())}
        >
          {busyAction === "invite:validate" ? "Mengecek..." : "Cek Token"}
        </button>
        <button
          type="button"
          disabled={busyAction !== null || tokenInput.trim().length < 10}
          onClick={() => void onRedeem(tokenInput.trim())}
        >
          {busyAction === "invite:redeem" ? "Mengklaim..." : "Redeem"}
        </button>
      </div>

      {validationResult && (
        <p style={{ marginTop: 0, marginBottom: "1rem" }}>
          Status token:{" "}
          <strong>{validationResult.valid ? "Valid" : "Tidak valid / kedaluwarsa"}</strong>
          {validationResult.valid && (
            <>
              {" "}
              (role: {validationResult.role_ceiling}, sisa pakai: {validationResult.remaining_uses})
            </>
          )}
        </p>
      )}

      <div style={{ paddingTop: "1rem", borderTop: "1px solid #444" }}>
        <h3 style={{ marginTop: 0, marginBottom: "0.5rem" }}>Undangan Saya</h3>
        {invitations.length === 0 ? (
          <p style={{ margin: 0 }}>Belum ada undangan yang dibuat.</p>
        ) : (
          <ul style={{ paddingLeft: "1.25rem", marginBottom: 0 }}>
            {invitations.map((inv) => {
              const isRevoked = inv.revoked_at !== null;
              const isExpired = new Date(inv.expires_at).getTime() <= now;
              const isExhausted = inv.use_count >= inv.max_uses;
              const statusLabel = isRevoked
                ? "Dicabut"
                : isExpired
                  ? "Kedaluwarsa"
                  : isExhausted
                    ? "Habis"
                    : "Aktif";

              return (
                <li key={inv.id} style={{ marginBottom: "0.5rem" }}>
                  <strong>{inv.intended_email ?? "Umum (siapa saja)"}</strong> ·{" "}
                  <span>{statusLabel}</span> · dipakai {inv.use_count}/{inv.max_uses} · role{" "}
                  <code>{inv.role_ceiling}</code>
                  {!isRevoked && (
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => void onRevoke(inv.id)}
                      style={{ marginLeft: "0.5rem" }}
                    >
                      {busyAction === `invite:revoke:${inv.id}` ? "Mencabut..." : "Revoke"}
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

