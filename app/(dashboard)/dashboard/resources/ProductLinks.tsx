'use client';

import Image from 'next/image';
import { useMemo, useRef, useState } from 'react';
import { notify } from '@/lib/useToastNotice';
import { filterProducts, productCaption, productPrice, referralLink, type ResourceProduct } from '@/lib/shop-resources';
import styles from './product-links.module.css';
import { getProductVideo } from '@/lib/product-videos';

export function CopyResource({ value, children, primary = false }: { value: string; children: React.ReactNode; primary?: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value); setCopied(true);
      notify('success', 'Copied to your clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch { notify('error', 'Copy did not work. Select the link or caption and copy it manually.'); }
  }
  return <button type="button" className={`si-button si-button-default ${primary ? 'si-button-primary' : 'si-button-outline'}`} onClick={copy}>{copied ? 'Copied' : children}</button>;
}
function ProductImage({ product }: { product: ResourceProduct }) {
  const [failed, setFailed] = useState(false);
  return product.image && !failed ? <Image src={product.image} width={420} height={360} alt={product.name} unoptimized onError={() => setFailed(true)} /> : <span className={styles.noImage}>Image coming soon</span>;
}
const labels = { phone: 'Phones', laptop: 'Laptops', watch: 'Watches', tablet: 'Tablets' };
export function ProductLinks({ products, available, code, reward }: { products: ResourceProduct[]; available: boolean; code: string; reward?: string }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [brand, setBrand] = useState('all');
  const [limit, setLimit] = useState(12);
  const [videosOnly, setVideosOnly] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [selected, setSelected] = useState<ResourceProduct | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const results = useMemo(() => filterProducts(products, query, category, brand).filter(product => !videosOnly || getProductVideo(product.id)), [products, query, category, brand, videosOnly]);
  const brands = [...new Set(products.map(product => product.brand).filter(Boolean))].sort();
  const link = selected ? referralLink(code, selected.id) : '';
  const caption = selected ? productCaption(selected, code) : '';
  const selectedVideo = selected ? getProductVideo(selected.id) : undefined;
  const videoCount = products.filter(product => getProductVideo(product.id)).length;
  function choose(product: ResourceProduct, showVideo = false) { setSelected(product); setVideoOpen(showVideo); dialog.current?.showModal(); }
  return <section className={styles.workspace} aria-labelledby="product-links-title">
    <div className={styles.heading}><div><span className={styles.eyebrow}>Your next recommendation</span><h2 id="product-links-title">Pick a product. Make it personal.</h2><p>Send people straight to the gadget you recommend, with your referral code already included.</p></div>{reward && <div className={styles.reward}><strong>{reward}</strong><span>per eligible gadget purchased</span><small>Phones, laptops, watches & tablets · Nigeria</small></div>}</div>
    {!available ? <div className={styles.empty}><h3>The shop catalogue is taking a moment.</h3><p>You can still share your shop link below. Reload this page to try the product list again.</p><a className="si-button si-button-outline si-button-default" href="/dashboard/resources">Reload catalogue</a></div> : <>
      <div className={styles.toolbar}><label className={styles.search}>Find a product<input type="search" value={query} onChange={event => { setQuery(event.target.value); setLimit(12); }} placeholder="Try Pixel 8, iPhone 14 or MacBook" /></label><label>Category<select value={category} onChange={event => { setCategory(event.target.value); setLimit(12); }}><option value="all">All gadgets</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Brand<select value={brand} onChange={event => { setBrand(event.target.value); setLimit(12); }}><option value="all">All brands</option>{brands.map(value => <option key={value}>{value}</option>)}</select></label></div>
      <div className={styles.results}><p role="status">{results.length} {results.length === 1 ? 'product' : 'products'}{query.trim() ? ` matching “${query.trim()}”` : ' to share'}</p><div className={styles.resultTools}>{videoCount > 0 && <button type="button" className="si-button si-button-outline si-button-sm" aria-pressed={videosOnly} onClick={() => { setVideosOnly(value => !value); setLimit(12); }}>{videosOnly ? '✓ ' : '▷ '}With video ({videoCount})</button>}<span>Prices follow the shop. Confirm again before posting.</span></div></div>
      {results.length ? <><div className={styles.grid}>{results.slice(0, limit).map(product => <article className={styles.card} key={product.id}><div className={styles.image}><ProductImage product={product} />{getProductVideo(product.id) && <button className={styles.videoBadge} type="button" onClick={() => choose(product, true)} aria-label={`Watch video for ${product.name}`}><span aria-hidden="true">▷</span> Video available</button>}</div><div className={styles.details}><span className={styles.condition}>{product.condition || labels[product.category]}</span><h3 title={product.name}>{product.name}</h3><strong>{productPrice(product.price)}</strong><div className={styles.cardActions}><button type="button" className="si-button si-button-primary si-button-default" onClick={() => choose(product)} aria-label={`Get referral link for ${product.name}`}>Get my link <span aria-hidden="true">↗</span></button><a href={referralLink(code, product.id)} target="_blank" rel="noopener noreferrer" aria-label={`View ${product.name} in the shop`}>View product</a></div></div></article>)}</div>{results.length > limit && <div className={styles.more}><button className="si-button si-button-outline si-button-default" type="button" onClick={() => setLimit(value => value + 12)}>Show more products</button><span>Showing {Math.min(limit, results.length)} of {results.length}</span></div>}</> : <div className={styles.empty}><h3>No matching gadgets</h3><p>Try a different model, or clear the filters to see the full catalogue.</p><button className="si-button si-button-outline si-button-default" type="button" onClick={() => { setQuery(''); setCategory('all'); setBrand('all'); setVideosOnly(false); setLimit(12); }}>Clear filters</button></div>}
    </>}
    <dialog className={`${styles.dialog} ${videoOpen && selectedVideo ? styles.videoDialog : ''}`} ref={dialog} onClose={() => setSelected(null)} aria-labelledby="product-share-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {selected && selectedVideo && videoOpen ? <div className={styles.videoModal}>
        <header className={styles.videoHeader}><div><span className={styles.eyebrow}>Product spotlight</span><p>Watch it. Share it. Make it yours.</p></div><button type="button" autoFocus className="si-button si-button-ghost si-button-icon" onClick={() => dialog.current?.close()} aria-label="Close product video">✕</button></header>
        <div className={styles.videoLayout}>
          <div className={styles.videoStage}><video key={selectedVideo.url} controls playsInline preload="none" poster={selectedVideo.poster} aria-label={selectedVideo.title} src={selectedVideo.url}><a href={selectedVideo.url}>Open product video</a></video><span>Portrait · 1080 × 1920 · {selectedVideo.durationSeconds} seconds</span></div>
          <div className={styles.videoInfo}>
            <span className={styles.videoCondition}>{selected.condition || 'Sure Imports shop'}</span><h2 id="product-share-title">{selected.name}</h2><div className={styles.videoPrice}><strong>{productPrice(selected.price)}</strong><span>Current shop price</span></div>
            <div className={styles.videoDownload}><a className="si-button si-button-primary si-button-default" href={selectedVideo.download} download={selectedVideo.filename} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></svg>Download video<span>MP4 · {selectedVideo.sizeMB} MB</span></a>{selectedVideo.youtube && <div className={styles.youtubeActions}><CopyResource value={selectedVideo.youtube}>Copy YouTube link</CopyResource><a href={selectedVideo.youtube} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div>}</div>
            <div className={styles.videoReferral}><label htmlFor="video-referral-link">Make sure the sale comes back to you</label><p>Include your product link when you share this video.</p><input id="video-referral-link" type="url" value={link} readOnly onFocus={event => event.target.select()} /><div><CopyResource value={link}>Copy product link</CopyResource><CopyResource value={caption}>Copy caption</CopyResource></div></div>
            <details className={styles.videoCaption}><summary>Preview your caption</summary><textarea aria-label="Product video caption" readOnly rows={7} value={caption} onFocus={event => event.target.select()} /></details>
            <p className={styles.videoHint}>Keep the Sure Imports watermark visible. Add your own voice and let people know you may earn a commission.</p>
          </div>
        </div>
      </div> : selected && <div className={styles.dialogBody}><header><span className={styles.eyebrow}>Ready to share</span><button type="button" autoFocus className="si-button si-button-outline si-button-icon" onClick={() => dialog.current?.close()} aria-label="Close product sharing">✕</button></header><div className={styles.selection}><div className={styles.selectedImage}><ProductImage key={selected.id} product={selected} /></div><div><h2 id="product-share-title">{selected.name}</h2><p>{productPrice(selected.price)}{selected.condition && ` · ${selected.condition}`}</p></div></div>{selectedVideo && <button className={styles.openVideo} type="button" onClick={() => setVideoOpen(true)}><span aria-hidden="true">▷</span><span><strong>Product video available</strong><small>Preview and download the finished spotlight</small></span><span aria-hidden="true">↗</span></button>}<label className={styles.linkLabel}>Your product referral link<input type="url" readOnly value={link} onFocus={event => event.target.select()} /></label><div className={styles.dialogActions}><CopyResource value={link} primary>Copy product link</CopyResource><a className="si-button si-button-outline si-button-default" href={`https://wa.me/?text=${encodeURIComponent(caption)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a></div><div className={styles.captionHeader}><label htmlFor="product-caption">A starting point for your post</label><CopyResource value={caption}>Copy caption</CopyResource></div><textarea id="product-caption" readOnly rows={7} value={caption} onFocus={event => event.target.select()} /><p className={styles.note}>Add your own voice and disclose that you may earn a commission. Prices can change; check the product page before you post.</p><details className={styles.tracking}><summary>How this link earns for you</summary><p>The link opens this exact product and carries your referral code. A valid referral can be remembered for 30 days before account attribution. Once a customer is assigned to an affiliate, that relationship stays with that affiliate; your link cannot replace an existing referral owner. Commission is based on eligible paid purchases, not clicks.</p><a href="https://www.sureimports.com/blog/how-sure-imports-affiliate-tracking-and-attribution-work" target="_blank" rel="noopener noreferrer">Read the tracking guide ↗</a></details></div>}
    </dialog>
  </section>;
}
