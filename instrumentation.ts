/**
 * instrumentation.ts
 *
 * Next.js Instrumentation hook.
 * Runs once when the server starts.
 *
 * Used here to discard benign "Failed to find Server Action" errors.
 * They come from clients holding a JS bundle from an older deployment;
 * the browser-side DeploymentMismatchHandler already refreshes those
 * clients (once per session). Logging them server-side only produced
 * noisy `docker logs` output and kept triggering log-based alerts.
 *
 * Set LOG_SUPPRESSED_WARNINGS=1 to write them again for debugging.
 */

export async function register() {
  // Only patch in Node.js runtime (not Edge)
  if (process.env.NEXT_RUNTIME === 'nodejs' || !process.env.NEXT_RUNTIME) {
    const originalStderrWrite = process.stderr.write.bind(process.stderr);

    // Benign deployment-version mismatches that need no server-side log.
    const SUPPRESSED_PATTERNS = [
      'Failed to find Server Action',
      'failed to pipe response',
    ];

    // Opt-in debug: emit suppressed messages through the ORIGINAL writer to
    // avoid recursing into this patched function.
    const logSuppressed = process.env.LOG_SUPPRESSED_WARNINGS === '1';

    process.stderr.write = function (
      chunk: string | Uint8Array,
      encodingOrCallback?: BufferEncoding | ((err?: Error | null) => void),
      callback?: (err?: Error | null) => void
    ): boolean {
      const message = typeof chunk === 'string' ? chunk : chunk.toString();

      const isSuppressed = SUPPRESSED_PATTERNS.some(pattern => message.includes(pattern));

      if (isSuppressed) {
        if (logSuppressed) {
          originalStderrWrite(`[suppressed-warning] ${message}`);
        }

        // Keep the stream.write callback contract even when the chunk is
        // discarded, so callers waiting on the callback cannot hang.
        const done =
          typeof encodingOrCallback === 'function'
            ? encodingOrCallback
            : typeof callback === 'function'
              ? callback
              : null;
        if (done) {
          process.nextTick(done);
        }

        return true;
      }

      // Let all other stderr output through normally
      if (typeof encodingOrCallback === 'function') {
        return originalStderrWrite(chunk, encodingOrCallback);
      }
      return originalStderrWrite(chunk, encodingOrCallback, callback);
    } as typeof process.stderr.write;
  }
}
