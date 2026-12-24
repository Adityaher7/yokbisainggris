import { useState } from "react";
import type { ConsentRecord } from "../lib/api";

interface ConsentCardProps {
  nativeModeEnabled: boolean;
  consents: ConsentRecord[];
  busyAction: string | null;
  onGrant: (consentType: string, policyVersion: string) => Promise<void>;
  onRevoke: (consentId: string, reason?: string) => Promise<void>;
}

const DEFAULT_CONSENTS = [
  { type: "privacy_policy", version: "1.0.0", labelEn: "Privacy Policy (UU PDP)", labelId: "Kebijakan Privasi (UU PDP)" },
  { type: "ai_processing", version: "1.0.0", labelEn: "AI Tutoring Data Processing", labelId: "Pemrosesan Data Tutor AI" },
];

export function ConsentCard({
  nativeModeEnabled,
  consents,
  busyAction,
  onGrant,
  onRevoke,
}: ConsentCardProps) {
  const [revokeReason, setRevokeReason] = useState("");

  const latestByType = new Map<string, ConsentRecord>();
  for (const record of consents) {
    if (!latestByType.has(record.consent_type)) {
      latestByType.set(record.consent_type, record);
    }
  }

  return (
    <section className="ybi-card" style={{ marginTop: "1rem" }}>
      <h3>{nativeModeEnabled ? "Privacy & Consent Ledger" : "Privasi & Riwayat Persetujuan"}</h3>
      <p className="ybi-muted" style={{ marginBottom: "0.75rem" }}>
        {nativeModeEnabled
          ? "Manage your active permissions. Every grant and revocation is audit-logged."
          : "Kelola izin privasi kamu. Setiap persetujuan dan pencabutan tercatat di audit log."}
      </p>

      <div style={{ display: "grid", gap: "0.75rem" }}>
        {DEFAULT_CONSENTS.map((item) => {
          const latest = latestByType.get(item.type);
          const isGranted = latest?.status === "granted";
          return (
            <div
              key={item.type}
              style={{
                border: "1px solid rgba(128,128,128,0.25)",
                borderRadius: "0.75rem",
                padding: "0.75rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <div>
                <strong>{nativeModeEnabled ? item.labelEn : item.labelId}</strong>
                <div className="ybi-muted" style={{ fontSize: "0.85rem" }}>
                  v{item.version} ·{" "}
                  {isGranted
                    ? nativeModeEnabled
                      ? "Granted"
                      : "Disetujui"
                    : latest?.status === "revoked"
                      ? nativeModeEnabled
                        ? "Revoked"
                        : "Dicabut"
                      : nativeModeEnabled
                        ? "Not granted yet"
                        : "Belum disetujui"}
                </div>
              </div>

              {isGranted && latest ? (
                <button
                  type="button"
                  className="ybi-btn ybi-btn-secondary"
                  disabled={busyAction !== null}
                  onClick={() => void onRevoke(latest.id, revokeReason.trim() || undefined)}
                >
                  {busyAction === `consent:revoke:${latest.id}`
                    ? nativeModeEnabled
                      ? "Revoking..."
                      : "Mencabut..."
                    : nativeModeEnabled
                      ? "Revoke"
                      : "Cabut Izin"}
                </button>
              ) : (
                <button
                  type="button"
                  className="ybi-btn"
                  disabled={busyAction !== null}
                  onClick={() => void onGrant(item.type, item.version)}
                >
                  {busyAction === `consent:grant:${item.type}`
                    ? nativeModeEnabled
                      ? "Saving..."
                      : "Menyimpan..."
                    : nativeModeEnabled
                      ? "Grant Consent"
                      : "Setujui"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <input
        type="text"
        placeholder={
          nativeModeEnabled
            ? "Optional reason when revoking consent"
            : "Alasan opsional saat mencabut izin"
        }
        value={revokeReason}
        onChange={(e) => setRevokeReason(e.target.value)}
        style={{ marginTop: "0.75rem", width: "100%" }}
      />
    </section>
  );
}
