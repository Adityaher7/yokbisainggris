import { useState } from "react";
import type { SrsCard } from "../lib/api";

interface SrsCardPanelProps {
  nativeModeEnabled: boolean;
  cards: SrsCard[];
  busyAction: string | null;
  onCreate: (frontText: string, backText: string, contextNote?: string) => Promise<void>;
  onReview: (cardId: string, quality: number) => Promise<void>;
}

export function SrsCardPanel({
  nativeModeEnabled,
  cards,
  busyAction,
  onCreate,
  onReview,
}: SrsCardPanelProps) {
  const [frontText, setFrontText] = useState("");
  const [backText, setBackText] = useState("");
  const [contextNote, setContextNote] = useState("");
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontText.trim() || !backText.trim()) return;
    await onCreate(frontText.trim(), backText.trim(), contextNote.trim() || undefined);
    setFrontText("");
    setBackText("");
    setContextNote("");
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="ybi-card" style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>{nativeModeEnabled ? "Spaced Repetition (SRS)" : "Kartu Hafalan (SRS)"}</h3>
        <span className="ybi-stat-pill">
          {cards.length} {nativeModeEnabled ? "cards" : "kartu"}
        </span>
      </div>

      <form
        onSubmit={handleCreate}
        style={{ display: "grid", gap: "0.5rem", marginTop: "0.75rem", marginBottom: "1rem" }}
      >
        <input
          type="text"
          placeholder={nativeModeEnabled ? "Front (phrase / word)" : "Depan (kata / frasa)"}
          value={frontText}
          onChange={(e) => setFrontText(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder={nativeModeEnabled ? "Back (meaning / translation)" : "Belakang (arti / terjemahan)"}
          value={backText}
          onChange={(e) => setBackText(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder={nativeModeEnabled ? "Context note (optional)" : "Catatan konteks (opsional)"}
          value={contextNote}
          onChange={(e) => setContextNote(e.target.value)}
        />
        <button
          type="submit"
          className="ybi-btn"
          disabled={busyAction !== null}
        >
          {busyAction === "srs:create"
            ? nativeModeEnabled
              ? "Adding..."
              : "Menambahkan..."
            : nativeModeEnabled
              ? "Add Card"
              : "Tambah Kartu"}
        </button>
      </form>

      {cards.length === 0 ? (
        <p className="ybi-muted">
          {nativeModeEnabled
            ? "No SRS cards yet. Add your first phrase above."
            : "Belum ada kartu SRS. Tambahkan kata atau frasa pertamamu di atas."}
        </p>
      ) : (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {cards.slice(0, 5).map((card) => {
            const revealed = revealedIds.includes(card.id);
            return (
              <div
                key={card.id}
                style={{
                  border: "1px solid rgba(128,128,128,0.25)",
                  borderRadius: "0.75rem",
                  padding: "0.75rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                  <strong>{card.front_text}</strong>
                  <span className="ybi-muted" style={{ fontSize: "0.8rem" }}>
                    {card.interval_days}d · EF {card.ease_factor}
                  </span>
                </div>

                {revealed ? (
                  <div style={{ marginTop: "0.5rem" }}>
                    <p style={{ margin: "0 0 0.25rem" }}>{card.back_text}</p>
                    {card.context_note && (
                      <p className="ybi-muted" style={{ fontSize: "0.85rem", margin: "0 0 0.5rem" }}>
                        {card.context_note}
                      </p>
                    )}
                    <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                      {[1, 2, 3, 4, 5].map((q) => (
                        <button
                          key={q}
                          type="button"
                          className="ybi-btn ybi-btn-secondary"
                          disabled={busyAction !== null}
                          onClick={() => void onReview(card.id, q)}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="ybi-btn ybi-btn-secondary"
                    style={{ marginTop: "0.5rem" }}
                    onClick={() => toggleReveal(card.id)}
                  >
                    {nativeModeEnabled ? "Show Answer" : "Lihat Jawaban"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
