# Plan: Upgrade Next.js 14.2 → 15.5 dan React 19 — 2026-12-30

## Konteks

Next.js 14 tidak lagi menerima perbaikan. Versi 15.5 adalah jalur upgrade yang didukung dan
memerlukan React 19 untuk App Router.

## Scope

- `next` 15.5.31, `react`/`react-dom` 19, tipe dan `eslint-config-next` yang sesuai.
- `params` pada route handler dan halaman invoice menjadi async (codemod resmi + koreksi manual).
- `next.config.mjs`: `serverExternalPackages`; `instrumentationHook` tidak lagi diperlukan.
- CI: `scripts/smoke-app.mjs` menguji image hasil build dengan database kosong sebelum deploy.

## Test scope

- `npx next typegen && npx tsc --noEmit`, `npm run lint`
- `scripts/smoke-app.mjs`: halaman publik, gambar, booking + bukti bayar, login, route admin dinamis
- Browser: beranda, wizard booking, login, seluruh menu admin

## Rollback

Revert commit ini lalu push; tidak ada perubahan skema database.

## Residual Gap

- [ ] CI hijau dan deploy sukses
- [ ] Produksi: health, halaman publik, redirect login, dan gambar normal setelah deploy
