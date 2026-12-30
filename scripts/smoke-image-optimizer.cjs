/**
 * Verifies that the built image can run Next.js image optimization with sharp.
 * Run: docker run --rm -i --entrypoint node <image> - < scripts/smoke-image-optimizer.cjs
 */
const sharp = require('sharp');
const { optimizeImage } = require('next/dist/server/image-optimizer');

const MIN_SHARP_VERSION = [0, 35, 5];
const TARGET_WIDTH = 32;

function isAtLeast(version, minimum) {
  const parts = version.split('-')[0].split('.').map(Number);
  const index = minimum.findIndex((value, i) => parts[i] !== value);
  return index === -1 || parts[index] > minimum[index];
}

async function main() {
  const version = sharp.versions.sharp;
  if (!isAtLeast(version, MIN_SHARP_VERSION)) {
    throw new Error(`sharp ${version} is older than ${MIN_SHARP_VERSION.join('.')}`);
  }

  const source = sharp({ create: { width: 64, height: 64, channels: 3, background: 'red' } });
  for (const format of ['jpeg', 'png', 'webp', 'gif']) {
    const buffer = await source.clone().toFormat(format).toBuffer();
    const output = await optimizeImage({ buffer, contentType: 'image/webp', quality: 75, width: TARGET_WIDTH });
    const { format: outputFormat, width } = await sharp(output).metadata();
    if (outputFormat !== 'webp' || width !== TARGET_WIDTH) {
      throw new Error(`${format}: unexpected output ${outputFormat} ${width}px`);
    }
  }
  console.log(`Image optimizer OK (sharp ${version}, libvips ${sharp.versions.vips})`);
}

main().catch((error) => { console.error(error); process.exit(1); });
