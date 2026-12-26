'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './EcosystemSupportLauncher.module.css';

type Contact = { id: string; label: string; description?: string; phone?: string; messageId?: string; defaultMessage?: string };
const fallback: Contact[] = [{ id: 'general', label: 'General enquiries', description: 'Sales, shipping and account support', messageId: 'CUR7YKW3K3RBA1' }];

function contactUrl(contact: Contact) {
  const phone = (typeof contact.phone === 'string' ? contact.phone : '').replace(/\D/g, '');
  const messageId = typeof contact.messageId === 'string' ? contact.messageId : '';
  const destination = /^\d{8,15}$/.test(phone) ? phone : /^[a-zA-Z0-9]+$/.test(messageId) ? `message/${messageId}` : null;
  const message = typeof contact.defaultMessage === 'string' && contact.defaultMessage.trim()
    ? contact.defaultMessage : 'Hello! I would like help with my Sure Imports affiliate account.';
  return destination ? `https://wa.me/${destination}?text=${encodeURIComponent(message)}` : null;
}

function WhatsAppIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.9 11.9 0 0 0 1.7 17.8L0 24l6.4-1.7A11.9 11.9 0 0 0 24 11.9c0-3.2-1.2-6.2-3.5-8.4ZM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.8 1 1-3.7-.3-.4A9.9 9.9 0 1 1 12 21.8Zm5.4-7.4c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2.1-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4Z" /></svg>;
}

export default function EcosystemSupportLauncher() {
  const pathname = usePathname();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>(fallback);
  const loaded = useRef(false);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    function dismissOutside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function dismissEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissEscape);
    };
  }, [open]);
  useEffect(() => {
    if (!open || loaded.current) return;
    const controller = new AbortController();
    void fetch('/api/support-contacts', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!Array.isArray(data?.data)) return;
        const valid = data.data.filter((contact: Contact) => contact && typeof contact.id === 'string' && typeof contact.label === 'string' && contact.label.trim() && contactUrl(contact));
        if (valid.length) { setContacts(valid); loaded.current = true; }
      }).catch(() => {});
    return () => controller.abort();
  }, [open]);

  function close() { setOpen(false); trigger.current?.focus(); }

  return <div ref={container} className={styles.support} data-global-support data-whatsapp-placement="floating"
    onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
    <button ref={trigger} type="button" className={styles.launcher} aria-expanded={open}
      aria-controls="affiliate-support-contacts" aria-haspopup="dialog" title="Contact us on WhatsApp" onClick={() => setOpen(value => !value)}>
      <WhatsAppIcon /><span>Support</span>
    </button>
    {open && <div ref={panel} id="affiliate-support-contacts" className={styles.panel} role="dialog" tabIndex={-1}
      aria-labelledby="affiliate-support-title" data-whatsapp-tray="floating">
      <header className={styles.header}>
        <div><h2 id="affiliate-support-title">Chat on WhatsApp</h2><p>Choose the right team</p></div>
        <button type="button" className={styles.close} aria-label="Close support" onClick={close}>×</button>
      </header>
      <div className={styles.contacts}>
        {contacts.map(contact => <a key={contact.id} href={contactUrl(contact)!} target="_blank" rel="noopener noreferrer"
          data-whatsapp-contact="managed" onClick={close}>
          <span className={styles.contactIcon}><WhatsAppIcon /></span>
          <span><strong>{contact.label}</strong>{typeof contact.description === 'string' && <span className={styles.description}>{contact.description}</span>}</span>
        </a>)}
      </div>
      <a className={styles.contactOptions} href="https://www.sureimports.com/contact-us#contact-options" target="_blank" rel="noopener noreferrer" onClick={close}>Other ways to contact us ↗</a>
    </div>}
  </div>;
}
