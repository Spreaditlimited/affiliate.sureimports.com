import 'server-only';
import { prisma } from '@/lib/prisma';
import { secureFingerprint } from '@/lib/security/crypto';

function rateLimitKey(key: string, action: string) {
  return secureFingerprint(key, `affiliate-limit-${action}-v1`);
}

export async function isRateLimited(key: string, action: string, windowMinutes = 15) {
  const keyHash = rateLimitKey(key, action);
  const existing = await prisma.affiliate_auth_limits.findUnique({
    where: { keyHash_action: { keyHash, action } },
    select: { blockedUntil: true, windowStarted: true },
  });
  if (!existing || existing.windowStarted < new Date(Date.now() - windowMinutes * 60_000)) return false;
  return Boolean(existing.blockedUntil && existing.blockedUntil > new Date());
}

export async function clearRateLimit(key: string, action: string) {
  const keyHash = rateLimitKey(key, action);
  await prisma.affiliate_auth_limits.deleteMany({ where: { keyHash, action } });
}

export async function rateLimit(key: string, action: string, maximum = 5, windowMinutes = 15) {
  const keyHash = rateLimitKey(key, action);
  const now = new Date();
  const resetBefore = new Date(now.getTime() - windowMinutes * 60_000);
  // MySQL serializes the upsert on the unique key; parallel requests cannot lose increments.
  // Assignment order matters: compare the old window before changing windowStarted.
  await prisma.$executeRaw`INSERT INTO affiliate_auth_limits
    (keyHash, action, windowStarted, count, blockedUntil, updatedAt)
    VALUES (${keyHash}, ${action}, ${now}, 1, NULL, ${now})
    ON DUPLICATE KEY UPDATE
      count = IF(windowStarted < ${resetBefore}, 1, count + 1),
      blockedUntil = IF(windowStarted < ${resetBefore}, NULL, blockedUntil),
      windowStarted = IF(windowStarted < ${resetBefore}, ${now}, windowStarted),
      updatedAt = ${now}`;
  const row = await prisma.affiliate_auth_limits.findUnique({ where: { keyHash_action: { keyHash, action } } });
  if (!row || (row.blockedUntil && row.blockedUntil > now)) return false;
  if (row.count > maximum) {
    await prisma.affiliate_auth_limits.updateMany({
      where: { keyHash, action, windowStarted: row.windowStarted },
      data: { blockedUntil: new Date(row.windowStarted.getTime() + windowMinutes * 60_000) },
    });
    return false;
  }
  return true;
}
