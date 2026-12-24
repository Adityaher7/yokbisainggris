import { useState } from "react";
import type { PlacementAttempt } from "../lib/api";

interface PlacementCardProps {
  nativeModeEnabled: boolean;
  attempts: PlacementAttempt[];
  busyAction: string | null;
  onSubmit: (score: number, totalQuestions: number) => Promise<void>;
}

export function PlacementCard({
  nativeModeEnabled,
  attempts,
  busyAction,
  onSubmit,
}: PlacementCardProps) {
  const [score, setScore] = useState(7);
  const [totalQuestions, setTotalQuestions] = useState(10);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(score, totalQuestions);
  };

  const latest = attempts[0] ?? null;

  return (
    <section className="ybi-card" style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3>{nativeModeEnabled ? "Placement Assessment" : "Tes Penempatan (CEFR)"}</h3>
        {latest && <span className="ybi-stat-pill xp">{latest.cefr_level}</span>}
      </div>
      <p className="ybi-muted" style={{ marginBottom: "0.75rem" }}>
        {nativeModeEnabled
          ? "Record your placement score to determine your CEFR level (A1-C2)."
          : "Simpan skor tes penempatan untuk menentukan level CEFR kamu (A1-C2)."}
      </p>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}
      >
        <label style={{ display: "flex", gap: "0.35rem", alignItems: "center" }}>
          <span>{nativeModeEnabled ? "Score:" : "Skor:"}</span>
          <input
            type="number"
            min={0}
            max={totalQuestions}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            style={{ width: "4.5rem" }}
          />
        </label>
        <label style={{ display: "flex", gap: "0.35rem", alignItems: "center" }}>
          <span>{nativeModeEnabled ? "Out of:" : "Dari:"}</span>
          <input
            type="number"
            min={1}
            max={100}
            value={totalQuestions}
            onChange={(e) => setTotalQuestions(Math.max(1, Number(e.target.value)))}
            style={{ width: "4.5rem" }}
          />
        </label>
        <button
          type="submit"
          className="ybi-btn"
          disabled={busyAction !== null}
        >
          {busyAction === "placement:submit"
            ? nativeModeEnabled
              ? "Saving..."
              : "Menyimpan..."
            : nativeModeEnabled
              ? "Submit Score"
              : "Simpan Skor"}
        </button>
      </form>

      {attempts.length > 0 && (
        <div style={{ marginTop: "0.75rem", fontSize: "0.9rem" }}>
          <strong>{nativeModeEnabled ? "Recent attempts:" : "Riwayat terakhir:"}</strong>
          <ul style={{ margin: "0.35rem 0 0", paddingLeft: "1.25rem" }}>
            {attempts.slice(0, 3).map((item) => (
              <li key={item.id}>
                <strong>{item.cefr_level}</strong> ({item.score}/{item.total_questions})
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
