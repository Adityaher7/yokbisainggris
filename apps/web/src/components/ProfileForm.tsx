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
    <form onSubmit={onSubmit} className="ybi-divider">
      <div className="ybi-row" style={{ marginBottom: "0.75rem" }}>
        <input
          className="ybi-input grow"
          type="text"
          value={displayName}
          onChange={(e) => onDisplayNameChange(e.target.value)}
          placeholder="Nama tampilan"
          disabled={busyAction !== null}
          required
        />
      </div>
      <div className="ybi-row-between">
        <label className="ybi-checkbox">
          <input
            type="checkbox"
            checked={leaderboardOptIn}
            onChange={(e) => onLeaderboardOptInChange(e.target.checked)}
            disabled={busyAction !== null}
          />
          Tampil di leaderboard
        </label>
        <button className="ybi-btn ybi-btn-primary" type="submit" disabled={busyAction !== null}>
          {busyAction === "profile" ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </div>
    </form>
  );
}
