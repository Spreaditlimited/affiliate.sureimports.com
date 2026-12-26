import { currentAffiliate } from '@/lib/auth/session';
import { prisma } from '@/lib/prisma';
import { PageHeader } from '../components/PageHeader';
import { ResourceToolkit } from './ResourceToolkit';
import { getResourceCatalogue } from '@/lib/shop-catalogue';
import { earningOpportunity } from '@/lib/earning-opportunities';

// Session cookies keep this page private; public catalogue fetches share a five-minute cache.

function money(amount: number, currency: string) {
  return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
}

export default async function ResourcesPage() {
  const affiliate = await currentAffiliate();
  if (!affiliate) return null;
  const [catalogue, services] = await Promise.all([getResourceCatalogue(), prisma.affiliate_program_services.findMany({
    where: { active: true },
    include: { currencyRates: { where: { active: true }, orderBy: { currency: 'asc' } }, unitRates: { where: { active: true }, orderBy: [{ currency: 'asc' }, { billingUnit: 'asc' }] }, eventRules: { where: { active: true }, orderBy: { sortOrder: 'asc' } } },
    orderBy: [{ sortOrder: 'asc' }, { displayName: 'asc' }],
  })]);
  const gadgetService = services.find(service => service.serviceKey === 'PHONES_AND_LAPTOPS' && service.eligibleAmountBasis === 'PER_ELIGIBLE_GADGET');
  const gadgetRate = gadgetService?.currencyRates.find(rate => rate.currency === 'NGN' && Number(rate.fixedAmount) > 0);
  const gadgetReward = gadgetRate ? money(Number(gadgetRate.fixedAmount), 'NGN') : undefined;
  return <><PageHeader eyebrow="Affiliate toolkit" title="Resources" description="Find a product, share your link and give your audience a useful recommendation." /><ResourceToolkit code={affiliate.referralCode} products={catalogue.products} catalogueAvailable={catalogue.available} gadgetReward={gadgetReward} services={services.map(earningOpportunity)} /></>;
}
