const ipHits = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(req: Request, bucket: string, maxRequests: number, windowMs: number = 60_000): boolean {
  try {
    const forwarded = req.headers.get('x-forwarded-for') || '';
    const ip = forwarded.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
    const key = `${bucket}:${ip}`;
    const now = Date.now();

    // Limpeza periódica para evitar crescimento de memória
    if (ipHits.size > 2000) {
      for (const [k, v] of ipHits.entries()) {
        if (v.resetAt <= now) ipHits.delete(k);
      }
    }

    const record = ipHits.get(key);
    if (!record || record.resetAt <= now) {
      ipHits.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }

    if (record.count >= maxRequests) {
      return false;
    }

    record.count += 1;
    return true;
  } catch {
    return true;
  }
}