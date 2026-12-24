import { getStrings } from "../lib/i18n";

interface ProfileFormProps {
  displayName: string;
  nativeModeEnabled: boolean;
  leaderboardOptIn: boolean;
  busyAction: string | null;
  onDisplayNameChange: (value: string) => void;
  onNativeModeEnabledChange: (value: boolean) => void;
  onLeaderboardOptInChange: (value: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProfileForm({
  displayName,
  nativeModeEnabled,
  leaderboardOptIn,
  busyAction,
  onDisplayNameChange,
  onNativeModeEnabledChange,
  onLeaderboardOptInChange,
  onSubmit,
}: ProfileFormProps) {
  const t = getStrings(nativeModeEnabled);

  return (
    <form onSubmit={onSubmit} className="ybi-divider">
      <div className="ybi-row" style={{ marginBottom: "0.75rem" }}>
        <input
          className="ybi-input grow"
          type="text"
          value={displayName}
          onChange={(e) => onDisplayNameChange(e.target.value)}
          placeholder={t.displayNamePlaceholder}
          disabled={busyAction !== null}
          required
        />
      </div>
      <div className="ybi-row" style={{ marginBottom: "0.75rem" }}>
        <label className="ybi-checkbox">
          <input
            type="checkbox"
            checked={nativeModeEnabled}
            onChange={(e) => onNativeModeEnabledChange(e.target.checked)}
            disabled={busyAction !== null}
          />
          {nativeModeEnabled ? t.nativeModeOn : t.nativeModeOff}
        </label>
      </div>
      <div className="ybi-row-between">
        <label className="ybi-checkbox">
          <input
            type="checkbox"
            checked={leaderboardOptIn}
            onChange={(e) => onLeaderboardOptInChange(e.target.checked)}
            disabled={busyAction !== null}
          />
          {t.leaderboardOptIn}
        </label>
        <button className="ybi-btn ybi-btn-primary" type="submit" disabled={busyAction !== null}>
          {busyAction === "profile" ? t.savingProfile : t.saveProfile}
        </button>
      </div>
    </form>
  );
}
