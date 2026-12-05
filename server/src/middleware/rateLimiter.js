export function createRateLimiter({ windowMs = 60_000, max = 60, message } = {}) {
  const hits = new Map();

  // Periodically prune expired IP records to prevent memory growth
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of hits.entries()) {
      const valid = timestamps.filter((t) => now - t < windowMs);
      if (valid.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, valid);
      }
    }
  }, Math.max(windowMs, 30_000));
  cleanupTimer.unref();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);

    if (recent.length >= max) {
      const retryAfterSec = Math.ceil((windowMs - (now - recent[0])) / 1000);
      res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
      return res.status(429).json({
        error: message || 'Too many requests. Please wait a moment and try again.',
      });
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

// Baseline API protection
export const apiGeneralLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 120,
  message: 'Too many requests from this IP. Please slow down.',
});

// Strict protection on code redemption (prevents code brute-forcing)
export const redeemLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 10,
  message: 'Too many code attempts. Please wait a few seconds before trying again.',
});

// Protects admin login & endpoints from brute-force
export const adminLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
  message: 'Too many admin requests. Please wait a minute and try again.',
});

// Protects YouTube channel sync from refresh spam
export const channelLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
  message: 'Channel sync rate limit reached. Please wait a moment.',
});
