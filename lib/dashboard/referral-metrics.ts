import 'server-only';
import { cache } from 'react';
import { prisma } from '@/lib/prisma';

// One account-scoped aggregate, instead of three separate scans. Request-local only.
export const getReferralMetrics = cache(async (affiliateId: number) => {
  const [row] = await prisma.$queryRaw<Array<{ visits: bigint; referrals: bigint; purchasers: bigint }>>`
    SELECT
      COALESCE(SUM(CASE WHEN r.source IS NULL OR r.source <> 'LINESCOUT' THEN 1 ELSE 0 END), 0) AS visits,
      COUNT(r.customerReference) AS referrals,
      COALESCE(SUM(CASE WHEN r.customerReference IS NOT NULL AND EXISTS (
        SELECT 1 FROM affiliate_conversions c WHERE c.referralId = r.id AND c.status <> 'VOIDED'
      ) THEN 1 ELSE 0 END), 0) AS purchasers
    FROM affiliate_referrals r WHERE r.affiliateId = ${affiliateId}`;
  return { linkVisits: Number(row?.visits || 0), total: Number(row?.referrals || 0), converted: Number(row?.purchasers || 0) };
});
