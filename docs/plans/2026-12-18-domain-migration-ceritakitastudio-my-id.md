# Migrasi Domain — ceritakitastudio.site → ceritakitastudio.my.id

Tanggal: 2026-12-18
Status: Complete — domain lama pensiun penuh; redirect `.studio` menunggu akses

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
- Vhost domain lama: redirect halaman ke domain baru. (Awalnya `/api/*` tetap
  dilayani untuk webhook/integrasi lama; sejak pensiun penuh, `/api/*` di-redirect
  308 — lihat bagian "Update 2026-12-18".)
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
- [x] CI hijau dan image baru ter-deploy.
- [x] Domain lama redirect ke domain baru (halaman 301; `/api/*` 308 sejak pensiun penuh).
- [x] Verifikasi akhir lolos.

Gap: 0

## Hasil verifikasi

- CI run `50204795865` untuk commit `c920cdc`: release-please, lint, typecheck,
  build/push GHCR, dan deploy VPS semuanya sukses.
- Container `ceritakita-booking` healthy; `/api/health` melaporkan database
  connected. Data tetap utuh: bookings 138, leads 791, meta_insights_daily 99,
  wa_clicks 8550, website_traffic 4598.
- Domain baru: canonical homepage dan blog, sitemap, robots, dan URL auth
  NextAuth semuanya memakai `https://ceritakitastudio.my.id`.
- Domain lama: halaman → 301 ke domain baru dengan path + query tetap; www dan
  HTTP juga redirect. `/api/*` awalnya tetap dilayani (health 200), lalu diganti
  308 ke domain baru saat pensiun penuh.
- `certbot renew --dry-run` berhasil untuk lineage `ceritakitastudio.site` dan
  `ceritakitastudio.my.id`.
- Script monitoring VPS (`ck-booking-monitor.py`, `smoke-check.sh`) sudah
  diarahkan ke domain baru.

## Tindak lanjut di luar scope

- Email pengirim masih `hello@ceritakitastudio.site` dan DNS Resend lama tetap
  dipertahankan sampai domain baru diverifikasi di Resend.
- Verifikasi properti domain baru di Google Search Console, Meta Business, dan
  pembaruan URL tujuan iklan dilakukan terpisah.

## Audit lanjutan — referensi domain lain

Setelah deploy awal, audit ulang menemukan referensi domain lama lain:
`ceritakita.studio` masih hardcode di `event_source_url` Meta CAPI, fallback URL
preview admin, fallback/default business email, dan seed footer email. Referensi
ini bukan bagian penggantian `.site`, tetapi berpotensi mengirim atribusi/event
ke host yang salah dan menampilkan alamat lama.

- [x] `event_source_url` CAPI memakai `getSiteUrl()` (env + fallback domain baru).
- [x] Fallback URL preview admin diarahkan ke domain baru.
- [x] Default/fallback email bisnis diselaraskan ke email bisnis aktif (Gmail)
      agar tidak memakai alamat domain lama yang tidak dipantau.
- [x] Seed footer email diselaraskan dengan data produksi.
- [x] Handle Instagram `@ceritakita.studio` sengaja tidak diubah karena merupakan
      handle sosial, bukan URL situs.

Residual gap di luar scope:

- `RESEND_FROM_EMAIL` masih `hello@ceritakitastudio.site`; verifikasi domain
  `.my.id` di Resend belum dilakukan karena API key Resend yang tersedia hanya
  berizin kirim. Perlu key dengan akses domain atau verifikasi via dashboard.
- `ceritakita.studio` adalah situs WordPress terpisah dengan DNS di luar akun
  Cloudflare ini dan tidak diubah.

## Test scope

- `nginx -t` dan reload diverifikasi lewat worker process.
- `curl` origin (`--resolve`) + publik via edge Cloudflare untuk apex, www,
  `/api/health`.
- `curl -I` domain lama untuk halaman (301) dan endpoint API (tidak redirect).
- `certbot certificates` untuk masa berlaku sertifikat.
- `git diff --stat` + `rg "ceritakitastudio.site"` setelah edit.
- Lint/typecheck di CI (gate sebelum build), health check deploy CI.

## Update 2026-12-18 — pensiun penuh domain lama

Watzap sudah tidak dilanggan lagi, sehingga pengecualian `/api/*` di domain lama
tidak diperlukan. Vhost `ceritakitastudio.site` sekarang mengarahkan seluruh
request ke domain baru:

- halaman, www, dan HTTP → 301 ke domain baru;
- `/api/*` → 308 ke domain baru agar method/body request tidak berubah;
- tidak ada lagi path yang diproxy ke aplikasi dari domain lama.

Sertifikat lama tetap diperlukan karena domain lama masih diproxy Cloudflare ke
origin; `certbot renew --dry-run` untuk kedua lineage tetap sukses. Integrasi
Watzap di kode dan env masih ada tetapi dorman.

Redirect `ceritakita.studio` (WordPress di DataKL) belum bisa dikerjakan karena
tidak ada akses wp-admin/cPanel/FTP atau DNS DataKL di mesin ini. Perlu akses
tersebut (atau pengarahan DNS ke VPS) untuk melanjutkan.

## Re-verifikasi 2026-12-18 (siang)

Dicek ulang dari luar (dig/curl/openssl) dan read-only ke VPS:

- DNS `.my.id`: NS Cloudflare, apex + www proxied. HTTPS 200; www dan HTTP → 301
  ke apex; sertifikat edge berlaku s.d. 2027-03-18.
- `/api/health` domain baru: healthy, database connected.
- `.site`: halaman/www/HTTP → 301 (path + query tetap); `/api/health` → 308.
- Canonical + `og:url` homepage dan blog, sitemap, robots memakai `.my.id`.
- Record Resend (`send.` MX/SPF, DKIM) di zona `.site` masih ada, jadi email
  dari `hello@ceritakitastudio.site` tetap terkirim.

Temuan tambahan:

- Webhook bot Telegram tidak terdaftar (`getWebhookInfo` → `url: ""`) saat
  dicek; tidak terkait redirect migrasi. Bila bot dipakai, daftarkan ke
  `https://ceritakitastudio.my.id/api/telegram/webhook` (Telegram tidak mengikuti
  redirect 308 dari domain lama). Cek dulu bahwa token bot yang sama tidak dipakai
  proses lain dengan `getUpdates`, karena `setWebhook` akan mematikan polling.
  Keputusan pemilik: webhook Telegram tidak dipakai lagi, jadi dibiarkan tidak
  terdaftar. Route `app/api/telegram/webhook` dan script setup tetap ada di kode
  (dorman), seperti integrasi Watzap.
- Zona `.my.id` belum punya TXT `google-site-verification`; verifikasi
  Search Console untuk domain baru masih perlu dilakukan dari akun pemilik.
- Kedua zona belum punya record `_dmarc` → sudah ditambahkan via API Cloudflare:
  `v=DMARC1; p=none; adkim=r; aspf=r` (mode monitor, tanpa `rua`). Rollback: hapus
  record TXT `_dmarc` di masing-masing zona.
- `ceritakita.studio` (WordPress) tidak dipakai lagi menurut pemilik dan boleh
  dihapus, tetapi DNS/hosting ada di DataKL (NS `ns1/ns2.datakl.com`), di luar
  akun Cloudflare. Penghapusan harus lewat panel DataKL.
