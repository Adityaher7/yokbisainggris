import { useState } from "react";
import type { AiTutorMessage, AiTutorSession } from "../lib/api";

interface AiTutorPanelProps {
  nativeModeEnabled: boolean;
  hasAiConsent: boolean;
  sessions: AiTutorSession[];
  activeSessionId: string | null;
  messages: AiTutorMessage[];
  busyAction: string | null;
  onSelectSession: (sessionId: string) => Promise<void>;
  onCreateSession: (title: string, cefrLevel: "A1" | "A2" | "B1" | "B2" | "C1" | "C2") => Promise<void>;
  onSendMessage: (content: string) => Promise<void>;
  onGoToPrivacy: () => void;
}

const CEFR_LEVELS: Array<"A1" | "A2" | "B1" | "B2" | "C1" | "C2"> = [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

export function AiTutorPanel({
  nativeModeEnabled,
  hasAiConsent,
  sessions,
  activeSessionId,
  messages,
  busyAction,
  onSelectSession,
  onCreateSession,
  onSendMessage,
  onGoToPrivacy,
}: AiTutorPanelProps) {
  const [newTitle, setNewTitle] = useState("");
  const [cefrLevel, setCefrLevel] = useState<"A1" | "A2" | "B1" | "B2" | "C1" | "C2">("A2");
  const [draft, setDraft] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim() || (nativeModeEnabled ? "Practice Session" : "Sesi Latihan");
    await onCreateSession(title, cefrLevel);
    setNewTitle("");
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const text = draft.trim();
    setDraft("");
    await onSendMessage(text);
  };

  if (!hasAiConsent) {
    return (
      <section className="ybi-card" style={{ marginBottom: "1rem" }}>
        <h3>{nativeModeEnabled ? "AI Tutor" : "Tutor AI"}</h3>
        <p className="ybi-muted" style={{ marginBottom: "0.75rem" }}>
          {nativeModeEnabled
            ? "Active AI processing consent (UU PDP) is required before starting a tutor session."
            : "Persetujuan pemrosesan data Tutor AI (UU PDP) diperlukan sebelum memulai sesi."}
        </p>
        <button type="button" className="ybi-btn" onClick={onGoToPrivacy}>
          {nativeModeEnabled ? "Open Privacy & Consent" : "Buka Privasi & Persetujuan"}
        </button>
      </section>
    );
  }

  return (
    <section className="ybi-card" style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>{nativeModeEnabled ? "AI Tutor" : "Tutor AI"}</h3>
        <span className="ybi-stat-pill xp">
          {sessions.length} {nativeModeEnabled ? "sessions" : "sesi"}
        </span>
      </div>

      <form
        onSubmit={handleCreate}
        style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem", marginBottom: "0.75rem" }}
      >
        <input
          type="text"
          placeholder={nativeModeEnabled ? "Session title (optional)" : "Judul sesi (opsional)"}
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          style={{ flex: "1 1 12rem" }}
        />
        <select
          value={cefrLevel}
          onChange={(e) =>
            setCefrLevel(e.target.value as "A1" | "A2" | "B1" | "B2" | "C1" | "C2")
          }
        >
          {CEFR_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
        <button type="submit" className="ybi-btn" disabled={busyAction !== null}>
          {busyAction === "tutor:create"
            ? nativeModeEnabled
              ? "Creating..."
              : "Membuat..."
            : nativeModeEnabled
              ? "New Session"
              : "Sesi Baru"}
        </button>
      </form>

      {sessions.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
          {sessions.slice(0, 6).map((s) => (
            <button
              key={s.id}
              type="button"
              className={
                s.id === activeSessionId ? "ybi-btn" : "ybi-btn ybi-btn-secondary"
              }
              disabled={busyAction !== null}
              onClick={() => void onSelectSession(s.id)}
            >
              {s.title} ({s.cefr_level})
            </button>
          ))}
        </div>
      )}

      {activeSessionId ? (
        <div>
          <div
            style={{
              display: "grid",
              gap: "0.5rem",
              maxHeight: "16rem",
              overflowY: "auto",
              padding: "0.5rem",
              border: "1px solid rgba(128,128,128,0.2)",
              borderRadius: "0.75rem",
              marginBottom: "0.75rem",
            }}
          >
            {messages.length === 0 ? (
              <p className="ybi-muted" style={{ margin: 0 }}>
                {nativeModeEnabled
                  ? "Write a sentence in English to start practicing."
                  : "Tulis satu kalimat bahasa Inggris untuk mulai latihan."}
              </p>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: "0.5rem 0.65rem",
                    borderRadius: "0.6rem",
                    background:
                      m.role === "user"
                        ? "rgba(59,130,246,0.12)"
                        : "rgba(16,185,129,0.12)",
                  }}
                >
                  <strong style={{ fontSize: "0.75rem", textTransform: "uppercase" }}>
                    {m.role === "user" ? (nativeModeEnabled ? "You" : "Kamu") : "Tutor"}
                  </strong>
                  <p style={{ margin: "0.2rem 0 0" }}>{m.content}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSend} style={{ display: "flex", gap: "0.5rem" }}>
            <input
              type="text"
              placeholder={
                nativeModeEnabled
                  ? "Type your sentence..."
                  : "Ketik kalimatmu..."
              }
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              style={{ flex: 1 }}
              required
            />
            <button type="submit" className="ybi-btn" disabled={busyAction !== null}>
              {busyAction === "tutor:send"
                ? nativeModeEnabled
                  ? "Sending..."
                  : "Mengirim..."
                : nativeModeEnabled
                  ? "Send"
                  : "Kirim"}
            </button>
          </form>
        </div>
      ) : (
        <p className="ybi-muted" style={{ margin: 0 }}>
          {nativeModeEnabled
            ? "Create or select a session to start chatting with the AI Tutor."
            : "Buat atau pilih sesi untuk mulai latihan dengan Tutor AI."}
        </p>
      )}
    </section>
  );
}
