import type { LeaderboardEntry } from "../lib/api";

interface LeaderboardCardProps {
  entries: LeaderboardEntry[];
}

export function LeaderboardCard({ entries }: LeaderboardCardProps) {
  return (
    <section className="ybi-card">
      <h2 className="ybi-card-title">
        <span>Leaderboard</span>
        <span className="ybi-badge gold">Top Learners</span>
      </h2>
      {entries.length === 0 ? (
        <p className="ybi-muted">Belum ada data leaderboard.</p>
      ) : (
        <ol className="ybi-lb-list">
          {entries.map((entry, idx) => (
            <li key={entry.user_id} className="ybi-lb-item">
              <div className="ybi-lb-left">
                <span className={`ybi-rank${idx === 0 ? " top1" : ""}`}>#{idx + 1}</span>
                <div>
                  <div style={{ fontWeight: 700 }}>{entry.display_name}</div>
                  <div className="ybi-muted" style={{ fontSize: "0.8rem" }}>
                    {entry.completed_lessons} lesson selesai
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
