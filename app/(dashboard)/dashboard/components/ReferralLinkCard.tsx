'use client';
import { notify } from '@/lib/useToastNotice';
import { useState } from 'react';
export function ReferralLinkCard({ code }: { code: string }) {
  const [copied, setCopied] = useState('');
  const ref = code.toLowerCase();
  const links = [{ key: 'sure', label: 'Sure Imports', value: `https://www.sureimports.com/?ref=${ref}` }, { key: 'linescout', label: 'LineScout sourcing', value: `https://linescout.sureimports.com/affiliates/${ref}` }];
  async function copy(key: string, value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(key); notify('success', 'Referral link copied.'); window.setTimeout(() => setCopied(''), 1800); }
    catch { notify('error', 'Select the link and copy it manually.'); }
  }
  return <section className="referral-link-card" aria-labelledby="referral-links-title">
    <div className="referral-card-heading"><p className="section-kicker">READY TO SHARE</p><h2 id="referral-links-title">Your referral links</h2><p>Use the right link for the service you’re recommending.</p></div>
    <div className="referral-link-options">{links.map(link => <div className="referral-link-option" key={link.key}><label htmlFor={'referral-'+link.key}>{link.label}</label><div><input id={'referral-'+link.key} readOnly value={link.value} onFocus={event => event.target.select()} /><button type="button" className="si-button si-button-outline" aria-label={'Copy '+link.label+' referral link'} onClick={() => copy(link.key, link.value)}>{copied === link.key ? 'Copied' : 'Copy'}</button></div></div>)}</div>
  </section>;
}
