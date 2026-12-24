export interface UiStrings {
  // Nav
  navLearn: string;
  navLeaderboard: string;
  navInvitations: string;
  navProfile: string;
  // ProfileForm
  displayNamePlaceholder: string;
  nativeModeOn: string;
  nativeModeOff: string;
  leaderboardOptIn: string;
  saveProfile: string;
  savingProfile: string;
  profileUpdatedNotice: string;
  // CourseList
  chooseCourse: string;
  courseCountSuffix: string;
  loadingCourses: string;
  doneShort: string;
  continueLearning: string;
  startLearning: string;
  reopen: string;
  open: string;
  // LessonPlayer
  courseCompletedBadge: string;
  courseCompletedTitle: string;
  courseCompletedDesc: (count: number) => string;
  backToCourses: string;
  lessonNotFound: string;
  back: string;
  lessonOf: (current: number, total: number) => string;
  alreadyDone: string;
  previous: string;
  saving: string;
  finishCourse: string;
  completeAndNext: string;
  finishPreview: string;
  nextPreview: string;
  // LeaderboardCard
  lbTitle: string;
  lbBadge: string;
  lbEmpty: string;
  lbLessonsCompleted: (count: number) => string;
  // InvitationCard
  invTitle: string;
  invTotal: string;
  invEmailPlaceholder: string;
  invHoursLabel: string;
  invCreating: string;
  invCreateBtn: string;
  invNewTokenNotice: string;
  invCopyToken: string;
  invTokenPlaceholder: string;
  invChecking: string;
  invCheckBtn: string;
  invRedeeming: string;
  invRedeemBtn: string;
  invTokenStatus: string;
  invValid: string;
  invInvalid: string;
  invRemainingUses: (role: string, remaining: number) => string;
  invMyInvitations: string;
  invEmpty: string;
  invPublic: string;
  invStatusRevoked: string;
  invStatusExpired: string;
  invStatusExhausted: string;
  invStatusActive: string;
  invUsed: (used: number, max: number) => string;
  invRevoking: string;
  invRevokeBtn: string;
  // AuthCard
  authCheckingSession: string;
  authTabLogin: string;
  authTabRegister: string;
  authTitleRegister: string;
  authTitleLogin: string;
  authRegistering: string;
  authLoggingIn: string;
  authRegisterBtn: string;
  authLoginBtn: string;
  authLoggingOut: string;
  authLogoutBtn: string;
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
  chooseCourse: "Choose a Course",
  courseCountSuffix: "Courses",
  loadingCourses: "Loading courses...",
  doneShort: "Done",
  continueLearning: "Continue Learning →",
  startLearning: "Start Learning →",
  reopen: "Review",
  open: "Open",
  courseCompletedBadge: "COURSE COMPLETED",
  courseCompletedTitle: "Awesome! You completed",
  courseCompletedDesc: (count) => `You have completed all ${count} lessons in this course.`,
  backToCourses: "Back to Course List",
  lessonNotFound: "Lesson not found.",
  back: "← Back",
  lessonOf: (current, total) => `Lesson ${current} of ${total}`,
  alreadyDone: "Completed",
  previous: "← Previous",
  saving: "Saving...",
  finishCourse: "Finish Course",
  completeAndNext: "Complete & Next →",
  finishPreview: "Finish Preview",
  nextPreview: "Next Preview →",
  lbTitle: "Leaderboard",
  lbBadge: "Top Learners",
  lbEmpty: "No leaderboard data yet.",
  lbLessonsCompleted: (count) => `${count} lessons completed`,
  invTitle: "Invitations",
  invTotal: "Total",
  invEmailPlaceholder: "Recipient email (optional)",
  invHoursLabel: "Hours:",
  invCreating: "Creating...",
  invCreateBtn: "Create Invite",
  invNewTokenNotice: "New token (shown only once):",
  invCopyToken: "Copy Token",
  invTokenPlaceholder: "Paste invitation token here",
  invChecking: "Checking...",
  invCheckBtn: "Check Token",
  invRedeeming: "Redeeming...",
  invRedeemBtn: "Redeem",
  invTokenStatus: "Token status:",
  invValid: "Valid",
  invInvalid: "Invalid",
  invRemainingUses: (role, remaining) => `role ${role} · ${remaining} uses left`,
  invMyInvitations: "My Invitations",
  invEmpty: "No invitations created yet.",
  invPublic: "Public (anyone)",
  invStatusRevoked: "Revoked",
  invStatusExpired: "Expired",
  invStatusExhausted: "Exhausted",
  invStatusActive: "Active",
  invUsed: (used, max) => `Used ${used}/${max}`,
  invRevoking: "Revoking...",
  invRevokeBtn: "Revoke",
  authCheckingSession: "Checking session...",
  authTabLogin: "Sign In",
  authTabRegister: "Register",
  authTitleRegister: "Create New Account",
  authTitleLogin: "Sign In to Account",
  authRegistering: "Registering...",
  authLoggingIn: "Signing in...",
  authRegisterBtn: "Register & Sign In",
  authLoginBtn: "Sign In",
  authLoggingOut: "Logging out...",
  authLogoutBtn: "Logout",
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
  chooseCourse: "Pilih Course",
  courseCountSuffix: "Course",
  loadingCourses: "Memuat courses...",
  doneShort: "Selesai",
  continueLearning: "Lanjut Belajar →",
  startLearning: "Mulai Belajar →",
  reopen: "Buka Ulang",
  open: "Buka",
  courseCompletedBadge: "COURSE SELESAI",
  courseCompletedTitle: "Mantap! Kamu menyelesaikan",
  courseCompletedDesc: (count) => `Semua ${count} lesson di course ini sudah kamu lewati.`,
  backToCourses: "Kembali ke Daftar Course",
  lessonNotFound: "Lesson tidak ditemukan.",
  back: "← Kembali",
  lessonOf: (current, total) => `Lesson ${current} dari ${total}`,
  alreadyDone: "Sudah Selesai",
  previous: "← Sebelumnya",
  saving: "Menyimpan...",
  finishCourse: "Selesaikan Course",
  completeAndNext: "Selesaikan & Lanjut →",
  finishPreview: "Selesai Preview",
  nextPreview: "Lanjut Preview →",
  lbTitle: "Leaderboard",
  lbBadge: "Top Learners",
  lbEmpty: "Belum ada data leaderboard.",
  lbLessonsCompleted: (count) => `${count} lesson selesai`,
  invTitle: "Invitations",
  invTotal: "Total",
  invEmailPlaceholder: "Email tujuan (opsional)",
  invHoursLabel: "Jam:",
  invCreating: "Membuat...",
  invCreateBtn: "Buat Undangan",
  invNewTokenNotice: "Token baru (hanya tampil sekali):",
  invCopyToken: "Salin Token",
  invTokenPlaceholder: "Tempel token undangan di sini",
  invChecking: "Mengecek...",
  invCheckBtn: "Cek Token",
  invRedeeming: "Mengklaim...",
  invRedeemBtn: "Redeem",
  invTokenStatus: "Status token:",
  invValid: "Valid",
  invInvalid: "Tidak valid",
  invRemainingUses: (role, remaining) => `role ${role} · sisa pakai ${remaining}`,
  invMyInvitations: "Undangan Saya",
  invEmpty: "Belum ada undangan yang dibuat.",
  invPublic: "Umum (siapa saja)",
  invStatusRevoked: "Dicabut",
  invStatusExpired: "Kedaluwarsa",
  invStatusExhausted: "Habis",
  invStatusActive: "Aktif",
  invUsed: (used, max) => `Dipakai ${used}/${max}`,
  invRevoking: "Mencabut...",
  invRevokeBtn: "Revoke",
  authCheckingSession: "Memeriksa sesi...",
  authTabLogin: "Masuk",
  authTabRegister: "Daftar",
  authTitleRegister: "Buat Akun Baru",
  authTitleLogin: "Masuk ke Akun",
  authRegistering: "Mendaftar...",
  authLoggingIn: "Masuk...",
  authRegisterBtn: "Daftar & Masuk",
  authLoginBtn: "Login",
  authLoggingOut: "Logging out...",
  authLogoutBtn: "Logout",
};

export function getStrings(nativeModeEnabled: boolean): UiStrings {
  return nativeModeEnabled ? EN_STRINGS : ID_STRINGS;
}
