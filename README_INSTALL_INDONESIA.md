# Paket Aturan Antigravity — yokbisainggris

Paket ini menambahkan aturan proyek dan workflow ke repository. Paket ini **tidak**
menginstal extension, MCP server, database connector, atau plugin pihak ketiga.

## Isi paket

- `AGENTS.md`: kontrak utama yang selalu dibaca agen.
- `.agents/rules/`: aturan PRD, keamanan, arsitektur, database, testing, dan change control.
- `.agents/skills/`: workflow audit, implementasi modul, migration, security review, dan verifikasi.
- `docs/AGENT_RULES/`: constitution, approval matrix, Definition of Done, dan decision log.

## Cara memasang di Windows

1. Tutup sesi coding Antigravity yang sedang berjalan.
2. Buat checkpoint Git terlebih dahulu:
   - Buka CMD.
   - Jalankan `cd /d C:\\Projects\\yokbisainggris`
   - Jalankan `git status --short`
   - Jika ada perubahan yang belum disimpan, jangan dibuang. Simpan/commit sesuai keputusanmu.
   - Jalankan `git log -1 --oneline` untuk mencatat checkpoint terakhir.
3. Ekstrak ZIP ini ke folder sementara, misalnya `C:\\Users\\<user>\\Downloads\\yokbisainggris-antigravity-setup`.
4. Salin `AGENTS.md`, folder `.agents`, dan folder `docs\\AGENT_RULES` dari hasil ekstraksi ke:
   `C:\\Projects\\yokbisainggris`
5. Jika Windows bertanya apakah ingin menimpa file, pilih **No/Skip** dan berhenti untuk memeriksa konflik. Jangan menimpa aturan atau file yang sudah ada tanpa review.
6. Pastikan struktur berikut ada:
   ```
   C:\\Projects\\yokbisainggris\\AGENTS.md
   C:\\Projects\\yokbisainggris\\.agents\\rules\\
   C:\\Projects\\yokbisainggris\\.agents\\skills\\
   C:\\Projects\\yokbisainggris\\docs\\AGENT_RULES\\
   ```
7. Buka Antigravity > buka project/folder `C:\\Projects\\yokbisainggris`.
8. Pilih **Request Review**, bukan Auto atau Turbo.
9. Aktifkan **Strict Mode** jika tersedia. Pastikan sandbox aktif dan akses di luar workspace ditolak.
10. Buka Settings > project > Customizations. Pastikan `AGENTS.md`, rules, dan skills proyek terdeteksi.
11. Mulai percakapan baru setelah aturan terpasang agar sesi baru memuat konfigurasi.

## Konfigurasi Antigravity yang disarankan

- Permission preset: Request Review.
- Strict Mode: ON jika tersedia.
- Terminal sandbox: ON jika tersedia.
- Outside-workspace access: Always Deny.
- Browser/network: Ask/deny by default; izinkan hanya untuk tugas yang disetujui.
- MCP servers: jangan pasang dulu.
- Plugins/extensions: jangan pasang dulu.
- Do not use Turbo.
- Jangan menambahkan folder lain ke project selain repository ini.

Catatan penting: perilaku dan nama pengaturan bisa berbeda antarversi Antigravity. Jika suatu opsi tidak tersedia, jangan menebak; kirim screenshot halaman Settings untuk diperiksa.

## Prompt pertama — audit read-only

Setelah aturan terdeteksi, kirim prompt ini:

> Mulai dengan mode READ-ONLY AUDIT. Patuhi AGENTS.md, semua project rules, dan skills yang relevan. Jangan mengubah, membuat, menghapus, memformat, menginstal, commit, atau menjalankan migration apa pun. Jangan membaca `.env`, secrets, private keys, database dumps, atau backup. Jangan menghubungkan database atau layanan eksternal.
>
> Audit repository yang sudah ada dan lanjutkan dari progres saat ini, jangan membangun ulang. Identifikasi PRD aktif dari metadata repository, baca dokumen PRD/arsitektur/security/implementation yang relevan, periksa Git status dan commit terakhir, lalu bandingkan implementasi dengan requirement.
>
> Hasilkan laporan: (1) baseline Git, (2) PRD aktif dan dokumen yang dibaca, (3) fitur yang sudah terimplementasi beserta bukti file/test, (4) partial/missing/blocked, (5) temuan security/privacy, (6) test yang benar-benar dijalankan, (7) konflik atau keputusan yang perlu pemilik proyek, dan (8) satu milestone berikutnya beserta acceptance criteria. Tandai setiap klaim PASS/FAIL/BLOCKED/NOT VERIFIED. Jangan mengubah file. Tunggu persetujuan saya sebelum implementasi.

## Mengapa belum memasang MCP atau plugin?

Untuk tahap awal, Antigravity sudah memiliki kemampuan membaca/menulis file workspace, menjalankan perintah, dan memeriksa kode. MCP tambahan memperluas akses agen ke sistem lain dan menambah risiko serta konfigurasi. Kita baru menambahkan MCP jika ada kebutuhan nyata, setelah server, izin, data yang dapat diakses, dan biaya ditinjau.

## Setelah audit

Jangan langsung memberi instruksi "bangun seluruh aplikasi". Periksa laporan audit terlebih dahulu. Pilih satu milestone, setujui scope dan acceptance criteria, baru minta agen implementasi. Gunakan Git diff dan tests untuk menerima hasil.
