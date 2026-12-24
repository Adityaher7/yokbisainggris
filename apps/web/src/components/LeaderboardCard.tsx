import type { LeaderboardEntry } from "../lib/api";
import { getStrings } from "../lib/i18n";

interface LeaderboardCardProps {
  entries: LeaderboardEntry[];
  nativeModeEnabled?: boolean;
}

export function LeaderboardCard({ entries, nativeModeEnabled = false }: LeaderboardCardProps) {
  const t = getStrings(nativeModeEnabled);

  return (
    <section className="ybi-card">
      <h2 className="ybi-card-title">
        <span>{t.lbTitle}</span>
        <span className="ybi-badge gold">{t.lbBadge}</span>
      </h2>
      {entries.length === 0 ? (
        <p className="ybi-muted">{t.lbEmpty}</p>
      ) : (
        <ol className="ybi-lb-list">
          {entries.map((entry, idx) => (
            <li key={entry.user_id} className="ybi-lb-item">
              <div className="ybi-lb-left">
                <span className={`ybi-rank${idx === 0 ? " top1" : ""}`}>#{idx + 1}</span>
                <div>
                  <div style={{ fontWeight: 700 }}>{entry.display_name}</div>
                  <div className="ybi-muted" style={{ fontSize: "0.8rem" }}>
                    {t.lbLessonsCompleted(entry.completed_lessons)}
                  </div>
                </div>
              </div>
              <span className="ybi-badge gold">{entry.total_xp} XP</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
