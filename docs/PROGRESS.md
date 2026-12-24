# Project Progress & Context — yokbisainggris

> **Single Source of Truth** untuk melacak status proyek dan menjaga konteks tetap konsisten di setiap sesi.

## 1. Environment & Konfigurasi Saat Ini
- **Backend (FastAPI):** `http://192.168.0.2:8000` (dijalankan dengan `uv run uvicorn yokbisainggris_api.main:app --host 0.0.0.0 --port 8000 --reload`)
- **Frontend (Web/Capacitor Android):** `apps/web`
- **CORS (`apps/api/src/yokbisainggris_api/main.py`):** Sudah mengizinkan `*settings.cors_origins`, `"http://localhost"`, dan `"capacitor://localhost"`.
- **Env:** `.env.production` bersih (tanpa BOM); `apps/web/src/lib/api.ts` punya fallback ke `http://192.168.0.2:8000`.
- **CI/CD:** GitHub Actions (`Build Android APK`) sukses menghasilkan artifact `yokbisainggris-debug-apk`.

## 2. Sudah Selesai ✅
- [x] Setup konektivitas Android Capacitor → FastAPI lokal (`192.168.0.2:8000`).
- [x] Perbaikan error `Unexpected token '<'` (rewrite `.env.production` tanpa BOM + fallback `API_BASE_URL` di `api.ts`).
- [x] Perbaikan error `Failed to fetch` (tambah origin `http://localhost` & `capacitor://localhost` ke `CORSMiddleware` di `main.py`).
- [x] Verifikasi autentikasi (Daftar / Masuk) dari APK Android ke backend lokal berhasil.
- [x] Verifikasi build APK lewat GitHub Actions.

## 3. Belum Selesai / Next Steps ⏳
- [ ] Commit & push perubahan `CORSMiddleware` di `apps/api/src/yokbisainggris_api/main.py`.
- [ ] Petakan fitur yang sudah & belum berdasarkan dokumen di `/docs` (PRD, teknik, implementasi, agent rules).
- [ ] Poles UI/UX & layout Android (safe area/status bar, spacing, responsivitas) — **ditunda sampai semua fitur beres**.

## 4. Catatan / Keputusan Penting
- UI/UX sengaja ditunda sampai semua fitur inti selesai agar tidak bolak-balik rebuild APK.
