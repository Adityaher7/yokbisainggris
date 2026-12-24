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
- [x] Commit & push perubahan `CORSMiddleware` dan `docs/PROGRESS.md` (`b936247`).
- [x] Import 4 file *agent rules* (`AGENT_WORKFLOW.md`, `DECISION_LOG.md`, `DEFINITION_OF_DONE.md`, `PROJECT_CONSTITUTION.md`) ke skill `yokbisainggris-dev`.
- [x] Import 5 file baseline v1.2.0 (`DECISION_LOG_2.md`, `FEATURE_BACKLOG.md`, `PRD_VERSION_HISTORY.md`, `SPEC_README.md`, `PACKAGE_MANIFEST.json`) ke staging skill `yokbisainggris-dev`.

## 3. Belum Selesai / Next Steps ⏳
- [ ] Import sisa subfolder di `/docs`: `docs/IMPLEMENTATION/`, `docs/PRD/`, `docs/PRODUCT/`, dan `docs/TECHNICAL/`.
- [ ] Petakan fitur yang sudah & belum berdasarkan dokumen `FEATURE_BACKLOG.md` dan `docs/IMPLEMENTATION/21_Implementation_Readiness_Checklist.md`.
- [ ] Poles UI/UX & layout Android (safe area/status bar, spacing, responsivitas) — **ditunda sampai semua fitur beres**.

## 4. Catatan / Keputusan Penting
- UI/UX sengaja ditunda sampai semua fitur inti selesai agar tidak bolak-balik rebuild APK.
