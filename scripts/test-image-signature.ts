/** Run: npx tsx scripts/test-image-signature.ts
 * Pure byte fixtures plus a temporary cwd. No live data, uploads or external APIs.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PADDING = Buffer.alloc(32);
const withPadding = (...parts: Array<string | number[]>) =>
  Buffer.concat([...parts.map((part) => typeof part === 'string' ? Buffer.from(part, 'latin1') : Buffer.from(part)), PADDING]);

const JPEG = withPadding([0xff, 0xd8, 0xff, 0xe0]);
const PNG = withPadding([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const WEBP = withPadding('RIFF', [0x24, 0, 0, 0], 'WEBP');
const AVIF = withPadding([0, 0, 0, 0x20], 'ftypavif');
const HEIC = withPadding([0, 0, 0, 0x18], 'ftypheic');

async function main() {
  const cwd = process.cwd();
  const temp = mkdtempSync(join(tmpdir(), 'ck-image-signature-'));
  for (const key of ['B2_APPLICATION_KEY_ID', 'B2_APPLICATION_KEY', 'B2_ENDPOINT', 'B2_BUCKET_NAME']) delete process.env[key];

  let checks = 0;
  async function check(name: string, work: () => void | Promise<void>) { await work(); checks++; console.log(`PASS ${name}`); }

  try {
    const { detectImageMimeType } = await import('../lib/image-signature');
    await check('accepts supported formats', () => {
      assert.equal(detectImageMimeType(JPEG), 'image/jpeg');
      assert.equal(detectImageMimeType(PNG), 'image/png');
      assert.equal(detectImageMimeType(WEBP), 'image/webp');
      assert.equal(detectImageMimeType(withPadding('GIF87a')), 'image/gif');
      assert.equal(detectImageMimeType(withPadding('GIF89a')), 'image/gif');
    });
    await check('rejects other content', () => {
      for (const content of [AVIF, HEIC, withPadding('<svg xmlns="x">'), withPadding('<?xml version="1.0"?>'), withPadding('%PDF-1.7'), withPadding('RIFF', [0, 0, 0, 0], 'WAVE')]) {
        assert.equal(detectImageMimeType(content), null);
      }
    });
    await check('rejects empty and truncated content', () => {
      assert.equal(detectImageMimeType(Buffer.alloc(0)), null);
      assert.equal(detectImageMimeType(Buffer.from([0xff, 0xd8])), null);
      assert.equal(detectImageMimeType(Buffer.from('RIFF')), null);
    });

    process.chdir(temp);
    const { saveUploadedFile, FileStorageError } = await import('../lib/file-storage');
    await check('storage rejects unsupported content with an allowed name and type', async () => {
      await assert.rejects(
        saveUploadedFile(AVIF, 'booking', 0, 'proof.jpg', 'image/jpeg'),
        (error: unknown) => error instanceof FileStorageError && error.code === 'INVALID_FILE'
      );
    });
    await check('storage saves a valid image using its detected type', async () => {
      const saved = await saveUploadedFile(PNG, 'booking', 0, 'proof.jpg', 'image/jpeg');
      assert.equal(saved.storage, 'local');
      assert.equal(saved.mimeType, 'image/png');
      assert.equal(readdirSync(join(temp, 'uploads', 'payment-proofs'), { recursive: true }).filter((entry) => String(entry).endsWith('.jpg')).length, 1);
    });
    console.log(`${checks} checks passed`);
  } finally {
    process.chdir(cwd);
    rmSync(temp, { recursive: true, force: true });
  }
}

// lib/file-lock keeps a cleanup timer running, so exit explicitly.
main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1); });
