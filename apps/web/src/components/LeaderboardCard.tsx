import type { LeaderboardEntry } from "../lib/api";

interface LeaderboardCardProps {
  entries: LeaderboardEntry[];
}

export function LeaderboardCard({ entries }: LeaderboardCardProps) {
  return (
    <section style={{ padding: "1.25rem", border: "1px solid #444", borderRadius: 10 }}>
      <h2 style={{ marginTop: 0 }}>Leaderboard</h2>
      {entries.length === 0 ? (
        <p style={{ marginBottom: 0 }}>Belum ada data leaderboard.</p>
      ) : (
        <ol style={{ marginBottom: 0 }}>
          {entries.map((entry) => (
            <li key={entry.user_id} style={{ marginBottom: "0.35rem" }}>
              <strong>{entry.display_name}</strong> — {entry.total_xp} XP ({entry.completed_lessons} lesson)
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
