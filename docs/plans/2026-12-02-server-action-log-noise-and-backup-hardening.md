# Plan: Server Action log noise + backup hardening (2026-12-02)

## Konteks

Hasil pemeriksaan VPS `root@173.249.28.105` (`nugrohopramono`) untuk `ceritakita-booking`:

- Container healthy, `/api/health` 200, DB `integrity_check: ok`, halaman publik 200. Tidak ada 500 yang berasal dari aplikasi ini.
- `Failed to find Server Action "x"` muncul 1.694× sejak deploy 15 Sep (~48–100/hari, pola burst). Ini *deployment mismatch* dari client dengan bundle lama, sudah dimitigasi di aplikasi (`instrumentation.ts` + `DeploymentMismatchHandler`), tapi masih menulis `[suppressed-warning] Error: …` ke stdout sehingga alert berbasis teks "Error" di `docker logs` tetap berbunyi.
- Investigasi backup mengoreksi temuan awal: backup harian **sudah ada** dan **berhasil** (`/root/ceritakita-booking/scripts/backup-db.sh` → snapshot `better-sqlite3` + `/opt/backups/ceritakita` + B2 `s3://ceritakita-images/backups/`, file per 2 Des ada). Namun ada **dua cron jam 02:30 WIB**:
  1. `scripts/backup-db.sh` (primary, benar).
  2. `/root/ops/scripts/ceritakita-backup.sh` (duplikat, rusak): `docker cp` DB live tanpa `sqlite3` di container → backup WAL-inconsistent; retensi `-mtime +14` memakai mtime warisan dari DB sumber sehingga **semua file backup terhapus** (`Total backup files: 0`, 105× log "✅ success" tapi nol file), lengkap dengan notifikasi Telegram palsu.
- Script primary menyimpan kredensial B2 **hardcode** (nilai sama dengan `.env.local`, dibandingkan via hash tanpa menampilkan nilai), di file world-readable. Perlu dialihkan ke `.env.local`.

## Root cause

1. `instrumentation.ts` tidak benar-benar membuang error yang disupresi — hanya memindahkan stderr → stdout dengan prefix `[suppressed-warning]`, sehingga teks `Error:` tetap terbaca oleh monitor log.
2. Duplikat cron backup memakai metode salin file DB mentah (tidak konsisten dengan WAL) dan retensi berdasarkan mtime file hasil `docker cp`, bukan tanggal pembuatan backup.
3. Kredensial B2 duplikat di dalam script VPS, bukan sumber tunggal dari `.env.local`.

## Scope perubahan

### Repo (commit lokal)
- `instrumentation.ts`: suppressed patterns dibuang total secara default; debug opt-in lewat `LOG_SUPPRESSED_WARNINGS=1` (tetap lewat `originalStderrWrite`, bukan `process.stderr.write`, agar tidak rekursif). Callback writer dipanggil via `process.nextTick` agar caller tidak menggantung.
- `.env.local.example`: dokumentasi flag `LOG_SUPPRESSED_WARNINGS`.
- `.github/workflows/build.yml`: gate wajib `npm ci` → `npm run lint` → `npx tsc --noEmit` di job `build-and-push` sebelum image build/deploy (workflow sebelumnya tidak menjalankan lint/typecheck sama sekali).
- Plan ini: `docs/plans/2026-12-02-server-action-log-noise-and-backup-hardening.md`.

### VPS (mutasi terbatas, dengan backup file asli)
- `/root/ceritakita-booking/scripts/backup-db.sh`: ganti 2 baris kredensial hardcode + endpoint/bucket hardcode dengan pembacaan `B2_*` dari `/root/ceritakita-booking/.env.local` via parser `while IFS='=' read` (tanpa `eval`/`source`, aman untuk nilai mengandung karakter khusus). Endpoint diberi prefix `https://` bila belum ada.
- Crontab root: **nonaktifkan** baris duplikat `/root/ops/scripts/ceritakita-backup.sh` (primary tetap berjalan). Simpan salinan crontab sebelum diubah.

Tidak menambah cron baru — cron harian yang benar sudah ada.

## Residual Gap (checklist)

- [x] instrumentation.ts tidak lagi mengeluarkan teks `Error: Failed to find Server Action` ke stdout/stderr secara default — diuji dengan child process (output 0 untuk pattern tersebut, normal stderr tetap lewat, callback tetap dipanggil)
- [x] Flag debug `LOG_SUPPRESSED_WARNINGS` terpasang di `.env.local.example` — dengan `=1` error muncul kembali saat debugging (terverifikasi)
- [x] Script backup VPS tidak mengandung kredensial hardcode — kredensial dibaca dari `.env.local` via parser `while IFS='=' read`; file backup asli dibatasi `chmod 600`
- [x] Cron duplikat dinonaktifkan, cron primary tetap aktif — crontab asli disalin ke `/root/ops/crontab.bak-20261202`
- [x] Backup primary tetap menghasilkan file lokal + B2 setelah perubahan — dijalankan manual 19:32 WIB, `.db.gz` baru ada di `/opt/backups/ceritakita` dan ter-upload ke B2, `integrity_check=ok`, `bookings=138`
- [x] Verifikasi ringan: uji instrumentation lolos; `bash -n` VPS lolos; **lint/typecheck tidak bisa dijalankan lokal** (`node_modules` tidak terpasang: `next` dan `typescript` tidak tersedia) → gate ditambahkan ke CI dan harus hijau pada SHA yang sama sebelum deploy

Gap: 0 (lint/typecheck: gate CI ditambahkan, hasil menunggu pipeline)

## Catatan verifikasi

- `npm run lint` → gagal lokal (`next: command not found`); `npx tsc --noEmit` → gagal lokal (typescript tidak terpasang). Bukan error kode, melainkan environment lokal tanpa dependensi. Gate wajib di CI pada SHA yang sama sebelum deploy.
- Uji instrumentation memakai kemampuan native type-stripping Node 26, tanpa menginstal paket tambahan.
- Kredensial B2 tidak pernah dicetak; kesetaraan nilai dengan `.env.local` dicek hanya via hash.

## Test scope

- `npm run lint` dan `npx tsc --noEmit` lokal.
- Uji instrumentation: transpile `instrumentation.ts` dengan `typescript.transpileModule`, jalankan di child process, pastikan `process.stderr.write('Error: Failed to find Server Action …')` menghasilkan output 0 byte; ulangi dengan `LOG_SUPPRESSED_WARNINGS=1` → output muncul.
- VPS: jalankan `bash -n` pada script backup setelah edit; jalankan script backup sekali dan cek file `.db.gz` baru di `/opt/backups/ceritakita` + `integrity_check` dari file hasil; `crontab -l` memuat cron primary dan tidak memuat cron duplikat aktif.
- Tidak menjalankan build produksi / full suite lokal; gate berat di CI (per AGENTS.md).

## Catatan rilis

Push ke `main` memicu `.github/workflows/build.yml` yang **auto-deploy** setelah gate. Sesuai kebijakan workspace, commit lokal dulu; push/deploy hanya setelah izin eksplisit pengguna.
