# Plan: Upgrade sharp dan validasi isi gambar — 2026-12-30

## Konteks

Pemeliharaan dependency: `sharp` 0.33.5 tertinggal dari rilis yang didukung. Validasi upload
juga hanya memakai tipe dan ekstensi yang dikirim client.

## Scope

- `sharp` → `^0.35.6`.
- `lib/image-signature.ts`: deteksi JPG/PNG/GIF/WEBP dari isi file.
- Dipakai di semua jalur upload gambar: `lib/file-storage.ts`, `api/uploads`, `api/portfolio`,
  `api/payment-settings`. Tipe yang disimpan mengikuti isi file, bukan klaim client.
- CI: smoke test image optimizer pada image hasil build, sebelum job deploy.

## Test scope

- `npx tsx scripts/test-image-signature.ts`
- `scripts/smoke-image-optimizer.cjs` (CI, di dalam image)
- Lint, typecheck, dan build di CI

## Residual Gap

- [ ] CI hijau dan deploy sukses
- [ ] `/api/health` sehat dan `/_next/image` mengembalikan gambar setelah deploy
- [ ] Upgrade major Next.js dikerjakan terpisah
