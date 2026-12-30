import type { FILE_CONSTRAINTS } from './constants';

export type ImageMimeType = typeof FILE_CONSTRAINTS.ALLOWED_IMAGE_TYPES[number];

const startsWith = (content: Buffer, signature: string, offset = 0) =>
  content.toString('latin1', offset, offset + signature.length) === signature;

const SIGNATURES: ReadonlyArray<{ mimeType: ImageMimeType; matches: (content: Buffer) => boolean }> = [
  { mimeType: 'image/jpeg', matches: (content) => startsWith(content, '\xff\xd8\xff') },
  { mimeType: 'image/png', matches: (content) => startsWith(content, '\x89PNG\r\n\x1a\n') },
  { mimeType: 'image/gif', matches: (content) => startsWith(content, 'GIF87a') || startsWith(content, 'GIF89a') },
  { mimeType: 'image/webp', matches: (content) => startsWith(content, 'RIFF') && startsWith(content, 'WEBP', 8) },
];

/**
 * Detect a supported image type from the file content. The declared MIME type and
 * extension come from the client, so they cannot be used to decide what a file is.
 */
export function detectImageMimeType(content: Buffer): ImageMimeType | null {
  return SIGNATURES.find(({ matches }) => matches(content))?.mimeType ?? null;
}
