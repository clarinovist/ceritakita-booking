# Plan: Tutup port 3001 publik (alert "Failed to proxy" 169.254.169.254) — 2026-12-21

## Konteks

Telegram PicoClaw (`/root/scripts/ck-booking-monitor.py`) mengirim alert berulang
(21 Des 00:55 & 08:30 WIB): `Failed to proxy http:/169.254.169.254/latest/meta-data/iam/security-credentials/`
dan `Failed to proxy http:/latest/user-data` dengan `ECONNREFUSED 127.0.0.1:80 / ::1:80`.

Temuan di VPS:

- Pola ini adalah probe scanner internet yang mencari kredensial cloud (SSRF/IMDS). Next.js
  (`router-server` → `proxyRequest`) mencoba mem-proxy URL ber-protocol dan gagal ke
  `localhost:80` di dalam container, jadi tidak ada data yang bocor (VPS juga tidak punya IMDS).
- Nginx vhost `ceritakitastudio.my.id` **sudah** memblok pola `169.254.169.254|/latest/(meta-data|user-data)`
  dengan `return 444`, tetapi alert tetap muncul.
- `docker-compose.yml` mem-publish `"3001:3000"` → docker-proxy listen di `0.0.0.0:3001` dan `[::]:3001`;
  `ufw` inactive dan `DOCKER-USER` kosong. `curl http://<vps>:3001/api/health` dari luar → 200.
  Container lain di VPS semuanya sudah di-bind ke `127.0.0.1`.

## Root cause

Port aplikasi Next.js terbuka langsung ke internet, sehingga request scanner melewati nginx
(blok 444, bot protection, header X-Forwarded-*) dan sampai ke Next.js.

## Scope perubahan

- `docker-compose.yml`: `ports: "3001:3000"` → `"127.0.0.1:3001:3000"`.
- Deploy lewat CI (`build.yml` melakukan `git reset --hard origin/main` + `docker compose up -d`), jadi
  compose VPS ikut berubah dari repo.

Tidak mengubah `ck-booking-monitor.py` (menambah exclude hanya akan menyembunyikan eksposur).

## Pengguna port 3001 (dicek sebelum perubahan)

- nginx `proxy_pass http://127.0.0.1:3001`, monitor `http://127.0.0.1:3001/`, CI health loop
  `http://127.0.0.1:3001/api/health` → tetap jalan.
- `grep` IP publik/`172.17.0.1`/`host.docker.internal`:3001 di `/root`, `/etc`, config PicoClaw → hanya
  dokumen plan lama; `.env.local` tidak memuat `:3001`.
- `tcpdump` 60 detik SYN ke :3001 dari luar loopback → 0 paket.

## Residual Gap

- [ ] CI hijau dan deploy sukses pada SHA commit ini
- [ ] `ss -ltnp` di VPS: 3001 hanya `127.0.0.1`
- [ ] Dari luar: `<vps>:3001` ditolak/timeout
- [ ] VPS: `curl 127.0.0.1:3001/api/health` → 200; `https://ceritakitastudio.my.id/` → 200
- [ ] Tidak ada `Failed to proxy` baru di `docker logs` setelah deploy

## Test scope

Perubahan hanya konfigurasi compose; verifikasi = health check CI + cek port/HTTP di atas.
