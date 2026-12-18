# Migrasi Domain — ceritakitastudio.site → ceritakitastudio.my.id

Tanggal: 2026-12-18
Status: In progress — menunggu deploy CI

## Konteks

Pengguna memindahkan domain website CeritaKita Studio dari `ceritakitastudio.site`
ke `ceritakitastudio.my.id`. Zona Cloudflare untuk domain baru sudah aktif, dan
token DNS Cloudflare sudah diperbarui. Aplikasi booking produksi berjalan di VPS
dengan reverse proxy nginx di depan container Next.js.

## Root cause / titik perubahan

Domain lama tertanam di beberapa lapisan:

1. DNS Cloudflare zona baru masih kosong.
2. Origin nginx hanya punya vhost dan sertifikat TLS untuk domain lama.
3. Fallback URL aplikasi (`NEXT_PUBLIC_SITE_URL`, `NEXTAUTH_URL`) masih domain lama.
4. Canonical/Open Graph, sitemap, robots, API base URL, dan beberapa dokumen
   operasional masih menulis domain lama secara hardcode.
5. Domain lama perlu tetap mengarah ke domain baru agar tautan lama, iklan, dan
   SEO tidak hilang.

## Scope

- DNS Cloudflare zona `ceritakitastudio.my.id`: record A apex + www, proxied.
- Vhost nginx domain baru dengan sertifikat Let's Encrypt (apex + www), redirect
  www ke apex.
- Vhost domain lama: redirect halaman ke domain baru, tetapi endpoint `/api/*`
  tetap dilayani untuk webhook/integrasi yang URL-nya belum diperbarui.
- Env VPS: `NEXTAUTH_URL`, `NEXT_PUBLIC_SITE_URL` → domain baru.
  `RESEND_FROM_EMAIL` sengaja tidak diubah dulu karena verifikasi domain Resend
  untuk domain baru belum dilakukan.
- Kode aplikasi: ganti fallback dan URL absolut domain lama di `app/**`,
  `lib/seo/site.ts`, `docker-compose.yml`, `scripts/setup-telegram-webhook.ts`,
  `.env.local.example`, dan contoh API di `README.md`.
- Tidak mengubah dokumen historis di `docs/plans/` lama dan email kontak
  `hello@ceritakitastudio.site` sampai email domain baru siap.

## Rencana fix

1. Backup record DNS kedua zona, vhost nginx lama, `.env`, dan `.env.local` VPS.
2. Buat record A `ceritakitastudio.my.id` dan `www` (grey-cloud) ke origin.
3. Pasang vhost HTTP baru, uji ACME webroot, terbitkan cert Let's Encrypt
   `ceritakitastudio.my.id` untuk apex + www, lalu aktifkan vhost HTTPS.
4. Aktifkan proxy Cloudflare pada kedua record dan uji akses HTTPS.
5. Update env VPS dan kode aplikasi; commit/push ke `main`.
6. Tunggu CI build + typecheck + lint + deploy image baru, verifikasi health.
7. Ubah vhost domain lama menjadi redirect ke domain baru (API tetap proxied).
8. Verifikasi end-to-end: DNS, TLS, health DB, redirect lama, canonical/sitemap,
   robots, dan endpoint API.

## Rollback

- DNS: backup record kedua zona tersimpan di `/tmp/ceritakita-migration` di mesin
  operator; record baru bisa dihapus atau diarahkan kembali ke origin.
- nginx/env: backup bertimestamp di VPS `/root/ceritakita-migration-backup/`.
- Kode: revert commit migrasi dan push ulang untuk memicu deploy image lama.
- Sertifikat: lineage `ceritakitastudio.my.id` bisa dihapus dengan certbot bila
  vhost dibatalkan.

## Residual Gap

- [x] DNS apex/www mengarah ke origin lalu proxied.
- [x] Sertifikat TLS origin valid untuk apex + www.
- [x] HTTPS publik domain baru berfungsi.
- [x] Env VPS memakai domain baru.
- [x] Kode tidak lagi memakai domain lama untuk URL situs.
- [ ] CI hijau dan image baru ter-deploy.
- [ ] Domain lama redirect ke domain baru; `/api/*` tetap jalan.
- [ ] Verifikasi akhir lolos.

## Test scope

- `nginx -t` dan reload diverifikasi lewat worker process.
- `curl` origin (`--resolve`) + publik via edge Cloudflare untuk apex, www,
  `/api/health`.
- `curl -I` domain lama untuk halaman (301) dan endpoint API (tidak redirect).
- `certbot certificates` untuk masa berlaku sertifikat.
- `git diff --stat` + `rg "ceritakitastudio.site"` setelah edit.
- Lint/typecheck di CI (gate sebelum build), health check deploy CI.
