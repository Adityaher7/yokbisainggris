import { useState } from "react";

interface CatCompanionCardProps {
  totalXp: number;
  completedLessons: number;
  nativeModeEnabled?: boolean;
}

export function CatCompanionCard({
  totalXp,
  completedLessons,
  nativeModeEnabled = false,
}: CatCompanionCardProps) {
  const [petCount, setPetCount] = useState(0);

  const stage =
    totalXp >= 300
      ? { face: "(=^･ω･^=)~☆", nameEn: "Master Cat", nameId: "Kucing Master" }
      : totalXp >= 100
        ? { face: "(=^･^=)/", nameEn: "Scholar Cat", nameId: "Kucing Pelajar" }
        : { face: "(=･ω･=)", nameEn: "Kitten Learner", nameId: "Anak Kucing" };

  const message =
    petCount > 0
      ? nativeModeEnabled
        ? "Purrr! Ready for the next lesson?"
        : "Purrr! Semangat ya, lanjut satu lesson lagi?"
      : completedLessons > 0
        ? nativeModeEnabled
          ? `Nice! You've finished ${completedLessons} lessons. Keep going!`
          : `Mantap! Sudah ${completedLessons} lesson selesai. Lanjut terus!`
        : nativeModeEnabled
          ? "Meow! Tap a course below to earn your first XP."
          : "Meow! Pilih course di bawah untuk dapat XP pertamamu.";

  return (
    <section className="ybi-card" style={{ marginBottom: "1rem" }}>
      <div className="ybi-row-between">
        <div className="ybi-row" style={{ gap: "0.75rem", alignItems: "center" }}>
          <div
            style={{
              fontSize: "1.35rem",
              fontWeight: 800,
              padding: "0.5rem 0.75rem",
              borderRadius: "12px",
              background: "rgba(59, 130, 246, 0.1)",
              whiteSpace: "nowrap",
            }}
            aria-label="Cat Companion"
          >
            {stage.face}
          </div>
          <div>
            <div className="ybi-row" style={{ gap: "0.45rem" }}>
              <strong>{nativeModeEnabled ? stage.nameEn : stage.nameId}</strong>
              <span className="ybi-badge gold">{totalXp} XP</span>
            </div>
            <p className="ybi-muted" style={{ margin: "0.2rem 0 0", fontSize: "0.9rem" }}>
              {message}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="ybi-btn ybi-btn-secondary"
          onClick={() => setPetCount((c) => c + 1)}
        >
          {nativeModeEnabled ? "Pet" : "Elus"} {petCount > 0 ? `(${petCount})` : ""}
        </button>
      </div>
    </section>
  );
}
