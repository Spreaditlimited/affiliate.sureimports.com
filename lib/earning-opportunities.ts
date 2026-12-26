type Numeric = number | string | { toString(): string } | null;
export type EarningService = {
  serviceKey: string; displayName: string; description: string | null;
  exclusionNotes: string | null; commissionType: string; eligibleAmountBasis: string;
  percentageRate: Numeric; recurring: boolean;
  currencyRates: { active: boolean; currency: string; fixedAmount: Numeric; percentageRate: Numeric }[];
  unitRates: { active: boolean; currency: string; unitRate: Numeric; billingUnit: string; destinationCountry: string; shippingMode: string }[];
  eventRules: { active: boolean; displayName: string; percentageRate: Numeric; description: string | null }[];
};
export type EarningOpportunity = { key: string; name: string; description: string; exclusion: string | null; rates: { label: string; value: string }[] };
function money(amount: Numeric, currency: string) {
  return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', { style: 'currency', currency, maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(Number(amount));
}
const friendly = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, character => character.toUpperCase());
export function earningOpportunity(service: EarningService): EarningOpportunity {
  let rates: EarningOpportunity['rates'] = [];
  const events = service.eventRules.filter(rule => rule.active);
  if (events.length) {
    rates = events.map(rule => ({ label: rule.displayName, value: `${Number(rule.percentageRate)}%` }));
  } else if (service.commissionType === 'PER_UNIT') {
    rates = service.unitRates.filter(rate => rate.active).map(rate => ({
      label: [`Per ${rate.billingUnit.toLowerCase()}`, rate.destinationCountry === '*' ? 'All destinations' : friendly(rate.destinationCountry), rate.shippingMode === '*' ? '' : friendly(rate.shippingMode)].filter(Boolean).join(' · '),
      value: money(rate.unitRate, rate.currency),
    }));
  } else if (service.commissionType === 'PERCENTAGE') {
    const overrides = service.currencyRates.filter(rate => rate.active && rate.percentageRate !== null);
    rates = overrides.map(rate => ({ label: `${rate.currency} payments`, value: `${Number(rate.percentageRate)}%` }));
    if (service.percentageRate !== null) rates.push({ label: overrides.length ? 'Other supported currencies' : service.recurring ? 'Subscription & eligible renewals' : 'Eligible product cost', value: `${Number(service.percentageRate)}%` });
  } else {
    rates = service.currencyRates.filter(rate => rate.active && Number(rate.fixedAmount) > 0 && (service.serviceKey !== 'PHONES_AND_LAPTOPS' || rate.currency === 'NGN')).map(rate => ({ label: service.serviceKey === 'PHONES_AND_LAPTOPS' ? 'Per eligible gadget · Nigeria' : `${rate.currency} purchases`, value: money(rate.fixedAmount, rate.currency) }));
  }
  return { key: service.serviceKey, name: service.displayName, description: service.description || 'Earn on qualifying paid purchases through your referral.', exclusion: service.exclusionNotes, rates };
}
