'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
type Notice = { id: string; title: string; message: string; href: string; tone: string };
export default function NotificationsMenu() {
  const [open, setOpen] = useState(false), [items, setItems] = useState<Notice[]>([]), [loading, setLoading] = useState(false), [error, setError] = useState('');
  const root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setLoading(true); setError('');
    fetch('/api/account/notifications', { cache: 'no-store', signal: controller.signal })
      .then(async response => { const data = await response.json(); if (!response.ok) throw Error(data.message || 'Could not load notifications.'); return data.items; })
      .then(setItems).catch(error => { if (error.name !== 'AbortError') setError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    function dismiss(event: PointerEvent) { if (!root.current?.contains(event.target as Node)) setOpen(false); }
    function escape(event: KeyboardEvent) { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } }
    document.addEventListener('pointerdown', dismiss); document.addEventListener('keydown', escape);
    return () => { controller.abort(); document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape); };
  }, [open]);
  return <div className="workspace-notifications" ref={root}>
    <button ref={trigger} type="button" className="si-button si-button-icon si-button-ghost" aria-label="Notifications" aria-expanded={open} aria-controls="affiliate-notices" onClick={() => setOpen(value => !value)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
    </button>
    {open && <section className="workspace-notification-panel" id="affiliate-notices" aria-label="Notifications" aria-busy={loading}>
      <header><strong>Notifications</strong><button type="button" aria-label="Close notifications" className="si-button si-button-icon si-button-ghost" onClick={() => { setOpen(false); trigger.current?.focus(); }}>×</button></header>
      {loading ? <p role="status">Loading notifications…</p> : error ? <p role="alert">{error} Close and reopen to try again.</p> : items.length ? <div>{items.map(item => <Link href={item.href} key={item.id} onClick={() => setOpen(false)}><i data-tone={item.tone} /><span><strong>{item.title}</strong><small>{item.message}</small></span></Link>)}</div> : <p>You’re all caught up.</p>}
    </section>}
  </div>;
}
