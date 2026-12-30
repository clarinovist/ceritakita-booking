# Plan: Konsistensi Autentikasi API Admin — 2026-12-30

## Scope

- Semua route `/api/admin/*`, `/api/meta/*`, `/api/debug/*`, dan `/api/test-b2` memakai `requireAuth`,
  sama seperti route admin lainnya.
- Tidak berubah: endpoint publik (homepage, services, booking), `/api/v1/*`, dan webhook, yang memiliki
  mekanisme sendiri.

## Test scope

- `scripts/smoke-app.mjs` (lokal dan CI): tanpa sesi → 401; dengan sesi admin → berfungsi seperti biasa.
- `npx tsc --noEmit`, `npm run lint`

## Rollback

Revert commit ini lalu push; tidak ada perubahan skema database.

## Residual Gap

- [ ] CI hijau, deploy sukses, dan endpoint produksi merespons 401 tanpa sesi
