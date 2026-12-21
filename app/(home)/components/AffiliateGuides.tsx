import './affiliate-guides.css';

const guides = [
  { slug: 'sure-imports-affiliate-program-earn-from-import-and-shipping-referrals', category: 'Start here', title: 'How the programme works', description: 'Choose a service, make a tracked referral and understand what needs to happen before you earn.', action: 'Read the programme guide' },
  { slug: 'sure-imports-affiliate-commission-rates-how-earnings-are-calculated', category: 'Your earnings', title: 'What each purchase earns', description: 'See the rates, the amounts that qualify and worked examples—including ₦10,000 per eligible retail gadget.', action: 'Understand the commission' },
  { slug: 'sure-imports-affiliate-payouts-review-periods-balances-withdrawals', category: 'Getting paid', title: 'From commission to payout', description: 'Understand the 14-day period, available balances, payment accounts and what happens if an entry is held.', action: 'See how payouts work' },
];
const more = [
  { slug: 'who-can-join-sure-imports-affiliate-program', title: 'Is the programme right for you?', description: 'Joining requirements for creators, consultants, communities and businesses.' },
  { slug: 'importation-affiliate-program-nigeria-earn-without-buying-stock', title: 'Start without buying stock', description: 'A practical first promotion, from choosing a customer problem to sharing your link.' },
  { slug: 'how-sure-imports-affiliate-tracking-and-attribution-work', title: 'How your referrals stay connected', description: 'The 30-day window, permanent ownership and what to check when a referral is missing.' },
  { slug: 'shipping-affiliate-program-nigeria-earn-with-ship-with-us', title: 'Earn from shipping referrals', description: 'Final billable weight, volume, eligible shipments and the customer information to prepare.' },
  { slug: 'sure-imports-shipping-affiliate-api-integration-guide-businesses', title: 'Connect your business with the API', description: 'Create owned shipping requests, choose the right plan and handle retries safely.' },
  { slug: 'linescout-affiliate-program-machine-bulk-white-label-sourcing', title: 'Refer a LineScout sourcing project', description: 'Machine, bulk-product and white-label projects, with separate sourcing and shipping rewards.' },
];
function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}
const url = (slug: string) => `https://www.sureimports.com/blog/${slug}`;

export function AffiliateGuides() {
  return <section className="ah-section ah-guides" id="guides" aria-labelledby="affiliate-guides-title">
    <div className="site-container">
      <div className="ah-heading ah-heading-split ah-guides-heading">
        <div><p className="ah-kicker">Affiliate guides</p><h2 id="affiliate-guides-title">Know what happens<br />after you share.</h2></div>
        <p>Get clear answers about referrals, commission and payouts. Start with the question you have today.</p>
      </div>
      <div className="ah-guide-cards">
        {guides.map((guide, index) => <a href={url(guide.slug)} className="ah-guide-card" key={guide.slug}>
          <div className="ah-guide-card-top"><span>{guide.category}</span><b aria-hidden="true">0{index + 1}</b></div>
          <h3>{guide.title}</h3><p>{guide.description}</p>
          <span className="ah-guide-action">{guide.action}<Arrow /></span>
        </a>)}
      </div>
      <div className="ah-guide-more-heading"><h3>More practical answers</h3><span>Pick the guide that fits your next step</span></div>
      <div className="ah-guide-links">
        {more.map(guide => <a href={url(guide.slug)} key={guide.slug}><div><h4>{guide.title}</h4><p>{guide.description}</p></div><Arrow /></a>)}
      </div>
    </div>
  </section>;
}
