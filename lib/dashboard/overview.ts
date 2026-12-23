import { refundCommissionDeductions, refundDeductionsByConversion } from '@/lib/refunds/affiliate-balances';
import 'server-only';
import { getReferralMetrics } from './referral-metrics';
import { prisma } from '@/lib/prisma';
import { publicPayoutAccount } from '@/lib/payouts';

export const DASHBOARD_PAGE_SIZE = 20;

function safePage(page: number) {
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function getDashboardOverview(affiliateId: number) {
  const [metrics, commissionRows, paid, payoutAccounts, refundDeduction, recent] = await Promise.all([
    getReferralMetrics(affiliateId),
    prisma.$queryRaw<Array<{ currency: string; status: string; amount: unknown; unreserved: unknown; entries: bigint }>>`
      SELECT c.commissionCurrency AS currency, c.status, SUM(c.commissionAmount) AS amount,
        SUM(CASE WHEN i.id IS NULL THEN c.commissionAmount ELSE 0 END) AS unreserved,
        COUNT(*) AS entries
      FROM affiliate_conversions c
      LEFT JOIN affiliate_payout_items i ON i.conversionId = c.id
      WHERE c.affiliateId = ${affiliateId}
      GROUP BY c.commissionCurrency, c.status`,
    prisma.affiliate_payouts.groupBy({ by: ['currency'], where: { affiliateId, status: 'PAID' }, _sum: { amount: true } }),
    prisma.affiliate_payout_accounts.count({ where: { affiliateId, status: 'VERIFIED' } }),
    refundCommissionDeductions(affiliateId),
    prisma.affiliate_conversions.findMany({
      where: { affiliateId },
      select: { id: true, pidConversion: true, service: { select: { displayName: true } }, externalOrderReference: true, commissionCurrency: true, commissionAmount: true, status: true, createdAt: true },
      orderBy: { createdAt: 'desc' }, take: 6,
    }),
  ]);
  const deductions = await refundDeductionsByConversion(affiliateId, recent.map(item => item.id));
  const balance = (currency: string) => {
    const available = commissionRows.find(row => row.currency === currency && row.status === 'AVAILABLE');
    const pending = commissionRows.find(row => row.currency === currency && row.status === 'PENDING');
    return {
      available: Math.max(0, Number(available?.unreserved || 0) - refundDeduction(currency)),
      pending: Math.max(0, Number(pending?.amount || 0) - refundDeduction(currency, 'PENDING')),
      paid: Number(paid.find(row => row.currency === currency)?._sum.amount || 0),
    };
  };
  return {
    linkVisits: metrics.linkVisits, totalReferrals: metrics.total, purchasingReferrals: metrics.converted,
    conversions: commissionRows.filter(row => row.status !== 'VOIDED').reduce((sum, row) => sum + Number(row.entries), 0),
    conversionRate: metrics.total ? metrics.converted / metrics.total * 100 : 0,
    payoutAccounts, balances: { NGN: balance('NGN'), USD: balance('USD') },
    recent: recent.map(item => ({ id: item.pidConversion, service: item.service.displayName, reference: item.externalOrderReference, currency: item.commissionCurrency, commission: item.status === 'VOIDED' ? 0 : Math.max(0, Number(item.commissionAmount) - (deductions.get(item.id) || 0)), status: item.status, date: item.createdAt })),
  };
}

export async function getReferralData(affiliateId: number, requestedPage = 1) {
  const { linkVisits, total, converted } = await getReferralMetrics(affiliateId);
  const page = Math.min(safePage(requestedPage), Math.max(1, Math.ceil(total / DASHBOARD_PAGE_SIZE)));
  const referrals = await prisma.affiliate_referrals.findMany({
    where: { affiliateId, customerReference: { not: null } },
    select: { pidReferral: true, landingPath: true, source: true, firstTouchAt: true, lastTouchAt: true, claimedAt: true, convertedAt: true, _count: { select: { conversions: { where: { status: { not: 'VOIDED' } } } } } },
    orderBy: { firstTouchAt: 'desc' },
    skip: (page - 1) * DASHBOARD_PAGE_SIZE,
    take: DASHBOARD_PAGE_SIZE,
  });

  return { linkVisits, total, converted, referrals, page, pageSize: DASHBOARD_PAGE_SIZE };
}

export async function getEarningsData(affiliateId: number, requestedPage = 1) {
  const [totals, conversionCount] = await Promise.all([
    prisma.affiliate_conversions.groupBy({
      by: ['commissionCurrency', 'status'],
      where: { affiliateId, status: { not: 'VOIDED' } },
      _sum: { commissionAmount: true },
    }),
    prisma.affiliate_conversions.count({ where: { affiliateId } }),
  ]);
  const page = Math.min(safePage(requestedPage), Math.max(1, Math.ceil(conversionCount / DASHBOARD_PAGE_SIZE)));
  const conversions = await prisma.affiliate_conversions.findMany({
    where: { affiliateId },
    include: { service: { select: { displayName: true } } },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * DASHBOARD_PAGE_SIZE,
    take: DASHBOARD_PAGE_SIZE,
  });

  const [refundDeduction, conversionDeductions, processing] = await Promise.all([
    refundCommissionDeductions(affiliateId),
    refundDeductionsByConversion(affiliateId, conversions.map(item => item.id)),
    prisma.affiliate_payouts.groupBy({ by: ['currency'], where: { affiliateId, status: { in: ['REQUESTED', 'PROCESSING', 'OTP_REQUIRED'] } }, _sum: { amount: true } }),
  ]);
  return {
    totals: totals.map((item) => ({ currency: item.commissionCurrency, status: item.status, amount: Math.max(0, Number(item._sum.commissionAmount ?? 0) - (['AVAILABLE','PENDING'].includes(item.status) ? refundDeduction(item.commissionCurrency, item.status) : 0)) })),
    processing: processing.map(item => ({ currency: item.currency, amount: Number(item._sum.amount ?? 0) })),
    total: conversionCount,
    page,
    pageSize: DASHBOARD_PAGE_SIZE,
    conversions: conversions.map((item) => ({
      id: item.pidConversion,
      service: item.sourceEventKey ? `${item.service.displayName} · ${item.sourceEventKey.toLowerCase().replaceAll('_', ' ')}` : item.service.displayName,
      reference: item.externalOrderReference,
      paymentCurrency: item.paymentCurrency,
      paymentAmount: Number(item.grossAmount),
      commissionCurrency: item.commissionCurrency,
      originalCommission: Number(item.commissionAmount),
      refundDeduction: conversionDeductions.get(item.id) || 0,
      commissionAmount: item.status === 'VOIDED' ? 0 : Math.max(0, Number(item.commissionAmount) - (conversionDeductions.get(item.id) || 0)),
      status: item.status,
      date: item.createdAt,
    })),
  };
}

export async function getPayoutData(affiliateId: number, requestedPage = 1) {
  const [refundDeduction, accounts, payoutCount, available] = await Promise.all([
    refundCommissionDeductions(affiliateId),
    prisma.affiliate_payout_accounts.findMany({
      where: { affiliateId },
      select: { pidPayoutAccount: true, provider: true, currency: true, detailsCiphertext: true, status: true, isDefault: true, verifiedAt: true },
      orderBy: [{ currency: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.affiliate_payouts.count({ where: { affiliateId } }),
    prisma.affiliate_conversions.groupBy({
      by: ['commissionCurrency'],
      where: { affiliateId, status: 'AVAILABLE', payoutItem: null },
      _sum: { commissionAmount: true },
    }),
  ]);
  const page = Math.min(safePage(requestedPage), Math.max(1, Math.ceil(payoutCount / DASHBOARD_PAGE_SIZE)));
  const payouts = await prisma.affiliate_payouts.findMany({
    where: { affiliateId },
    select: { pidPayout: true, provider: true, currency: true, amount: true, status: true, requestedAt: true, processedAt: true },
    orderBy: { requestedAt: 'desc' },
    skip: (page - 1) * DASHBOARD_PAGE_SIZE,
    take: DASHBOARD_PAGE_SIZE,
  });

  return {
    accounts: accounts.map(publicPayoutAccount),
    total: payoutCount,
    page,
    pageSize: DASHBOARD_PAGE_SIZE,
    payouts: payouts.map((item) => ({ ...item, amount: Number(item.amount) })),
    available: {
      NGN: Math.max(0, Number(available.find((item) => item.commissionCurrency === 'NGN')?._sum.commissionAmount ?? 0) - refundDeduction('NGN')),
      USD: Math.max(0, Number(available.find((item) => item.commissionCurrency === 'USD')?._sum.commissionAmount ?? 0) - refundDeduction('USD')),
    },
  };
}

export async function getDashboardNotifications(affiliateId: number) {
  const [refundDeduction, available, pending, payoutAccounts, payouts] = await Promise.all([
    refundCommissionDeductions(affiliateId),
    prisma.affiliate_conversions.groupBy({
      by: ['commissionCurrency'],
      where: { affiliateId, status: 'AVAILABLE', payoutItem: null },
      _sum: { commissionAmount: true },
    }),
    prisma.affiliate_conversions.count({ where: { affiliateId, status: 'PENDING' } }),
    prisma.affiliate_payout_accounts.count({ where: { affiliateId, status: 'VERIFIED' } }),
    prisma.affiliate_payouts.findMany({
      where: { affiliateId, status: { in: ['REQUESTED', 'PROCESSING', 'FAILED'] } },
      select: { pidPayout: true, status: true, currency: true, amount: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
      take: 3,
    }),
  ]);

  const items: Array<{ id: string; title: string; message: string; href: string; tone: 'info' | 'success' | 'warning'; date: string }> = payouts.map((payout) => ({
    id: `payout-${payout.pidPayout}-${payout.status}`,
    title: payout.status === 'FAILED' ? 'Payout needs attention' : 'Payout is being processed',
    message: payout.status === 'FAILED'
      ? `${payout.currency} payout ${payout.pidPayout} was not completed. Review its status on the payouts page.`
      : `${payout.currency} ${Number(payout.amount).toLocaleString()} payout is ${payout.status.toLowerCase()}.`,
    href: '/dashboard/payouts',
    tone: payout.status === 'FAILED' ? 'warning' : 'info',
    date: payout.updatedAt.toISOString(),
  }));

  for (const balance of available) {
    const amount = Math.max(0, Number(balance._sum.commissionAmount ?? 0) - refundDeduction(balance.commissionCurrency));
    if (amount > 0) items.push({
      id: `available-${balance.commissionCurrency}-${amount}`,
      title: 'Earnings available',
      message: `${balance.commissionCurrency} ${amount.toLocaleString()} is available to withdraw.`,
      href: '/dashboard/payouts',
      tone: 'success',
      date: new Date(0).toISOString(),
    });
  }
  if (pending > 0) items.push({ id: `pending-${pending}`, title: 'Commissions pending', message: `${pending.toLocaleString()} commission${pending === 1 ? '' : 's'} awaiting release.`, href: '/dashboard/earnings', tone: 'info', date: new Date(0).toISOString() });
  if (payoutAccounts === 0) items.push({ id: 'payout-setup-required', title: 'Complete your payout setup', message: 'Add a Nigerian bank account or PayPal email before requesting a payout.', href: '/dashboard/payouts', tone: 'warning', date: new Date(0).toISOString() });
  return items.slice(0, 6);
}
