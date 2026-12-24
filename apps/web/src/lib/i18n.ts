export interface UiStrings {
  navLearn: string;
  navLeaderboard: string;
  navInvitations: string;
  navProfile: string;
  displayNamePlaceholder: string;
  nativeModeOn: string;
  nativeModeOff: string;
  leaderboardOptIn: string;
  saveProfile: string;
  savingProfile: string;
  profileUpdatedNotice: string;
}

const EN_STRINGS: UiStrings = {
  navLearn: "Learn",
  navLeaderboard: "Leaderboard",
  navInvitations: "Invitations",
  navProfile: "Account",
  displayNamePlaceholder: "Display name",
  nativeModeOn: "Native Mode: ON (English only)",
  nativeModeOff: "Native Mode: OFF (Indonesian support)",
  leaderboardOptIn: "Show on leaderboard",
  saveProfile: "Save Profile",
  savingProfile: "Saving...",
  profileUpdatedNotice: "Profile updated!",
};

const ID_STRINGS: UiStrings = {
  navLearn: "Belajar",
  navLeaderboard: "Peringkat",
  navInvitations: "Undangan",
  navProfile: "Akun",
  displayNamePlaceholder: "Nama tampilan",
  nativeModeOn: "Native Mode: ON (English only)",
  nativeModeOff: "Native Mode: OFF (Dukungan Bahasa Indonesia)",
  leaderboardOptIn: "Tampil di leaderboard",
  saveProfile: "Simpan Profil",
  savingProfile: "Menyimpan...",
  profileUpdatedNotice: "Profil berhasil diperbarui!",
};

export function getStrings(nativeModeEnabled: boolean): UiStrings {
  return nativeModeEnabled ? EN_STRINGS : ID_STRINGS;
}
