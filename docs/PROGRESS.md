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
- [x] Commit & push perubahan `CORSMiddleware` dan `docs/PROGRESS.md` (`b936247`, `356e8af`).
- [x] Ingestion seluruh 58 file spesifikasi v1.2.0 (`DECISION_LOG`, `FEATURE_BACKLOG`, `PRD_VERSION_HISTORY`, `SPEC_README`, `PACKAGE_MANIFEST`, `PRODUCT`, `TECHNICAL`, `PRD 00–21`, `IMPLEMENTATION 01–22`) ke staging skill `yokbisainggris-dev`.

## 3. Peta Jalan Aktif: Phase 0 (`21_Implementation_Readiness_Checklist.md`) ⏳
- [ ] **Slice 0A:** Repository quality gates & config validation (`pnpm check`, lint/typecheck backend).
- [ ] **Slice 0B:** PostgreSQL lokal + migrasi Alembic baseline (users, profiles, roles, permissions, sessions, invitations).
- [ ] **Slice 0C:** Identity, invitation atomik, opaque cookie session + CSRF protection.
- [ ] **Slice 0D:** RBAC deny-by-default, ownership helper (anti-BOLA), error envelope, request ID & audit log.
- [ ] **Slice 0E:** Frontend app shell, localization catalog & 1 toggle `native_mode_enabled`.
- [ ] **Slice 0F:** CI green & OpenAPI contract snapshot test.
- [ ] Poles UI/UX & layout Android (safe area/status bar, spacing, responsivitas) — **ditunda sampai semua fitur inti beres**.

## 4. Catatan / Keputusan Penting
- UI/UX sengaja ditunda sampai semua fitur inti selesai agar tidak bolak-balik rebuild APK.
- Perubahan spesifikasi & release blockers mengacu pada `DECISION_LOG.md` dan `docs/PRD/20_Open_Decisions_and_Risks.md`.
