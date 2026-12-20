/**
 * Helpers for building safe object-storage keys from user-supplied names.
 * Characters such as '#', '?', spaces or '..' break public URLs or paths,
 * so every upload route must pass user file names through these helpers.
 */

export function sanitizePathSegment(value: string): string {
  return value
    .split('/')
    .map((segment) => segment
      .toLowerCase()
      .replace(/\.\./g, '')
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-|-$/g, ''))
    .filter(Boolean)
    .join('/');
}

export function sanitizeFileName(fileName: string): string {
  const extension = fileName.includes('.') ? `.${fileName.split('.').pop()?.toLowerCase() || ''}` : '';
  const baseName = fileName.replace(/\.[^.]+$/, '');
  const safeBase = baseName
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '') || 'file';

  return `${safeBase}${extension}`;
}
