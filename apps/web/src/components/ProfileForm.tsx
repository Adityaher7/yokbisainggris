interface ProfileFormProps {
  displayName: string;
  leaderboardOptIn: boolean;
  busyAction: string | null;
  onDisplayNameChange: (value: string) => void;
  onLeaderboardOptInChange: (value: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProfileForm({
  displayName,
  leaderboardOptIn,
  busyAction,
  onDisplayNameChange,
  onLeaderboardOptInChange,
  onSubmit,
}: ProfileFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      style={{
        display: "flex",
        gap: "0.75rem",
        flexWrap: "wrap",
        alignItems: "center",
        marginTop: "1rem",
        paddingTop: "1rem",
        borderTop: "1px solid #444",
      }}
    >
      <input
        type="text"
        value={displayName}
        onChange={(e) => onDisplayNameChange(e.target.value)}
        placeholder="Nama tampilan"
        disabled={busyAction !== null}
        required
      />
      <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
        <input
          type="checkbox"
          checked={leaderboardOptIn}
          onChange={(e) => onLeaderboardOptInChange(e.target.checked)}
          disabled={busyAction !== null}
        />
        Tampil di leaderboard
      </label>
      <button type="submit" disabled={busyAction !== null}>
        {busyAction === "profile" ? "Menyimpan..." : "Simpan Profil"}
      </button>
    </form>
  );
}
