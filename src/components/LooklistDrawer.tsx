import { Mail, MessageCircle, Trash2, X } from 'lucide-react';
import { ATELIER_CONTACT, Product, buildWhatsAppOrderLink } from '../data/catalog';

interface LooklistDrawerProps {
  open: boolean;
  onClose: () => void;
  savedProducts: Product[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onInspectProduct: (product: Product) => void;
}

export function LooklistDrawer({
  open,
  onClose,
  savedProducts,
  onRemove,
  onClearAll,
  onInspectProduct,
}: LooklistDrawerProps) {
  if (!open) return null;

  const listSummary = savedProducts
    .map((p, idx) => `${idx + 1}. ${p.name} (${p.maisonLabel})`)
    .join('\n');

  const whatsappShortlistUrl = buildWhatsAppOrderLink(
    `Hello Serenity Atelier,\nI would like to inquire about placing an order for my saved Looklist:\n\n${listSummary}\n\nPlease share pricing, sizing availability, and ordering details. Thank you.`
  );

  const emailShortlistUrl = `mailto:${ATELIER_CONTACT.email}?subject=${encodeURIComponent(
    'Serenity Atelier — Looklist Order Inquiry'
  )}&body=${encodeURIComponent(
    `Hello Serenity Atelier,\n\nI would like to inquire about ordering the following saved pieces:\n\n${listSummary}\n\nPlease let me know pricing and availability.\n\nWarm regards,`
  )}`;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Atelier Looklist"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <div>
            <span className="eyebrow eyebrow-gold" style={{ display: 'block' }}>
              Atelier Shortlist
            </span>
            <h3>Saved Looklist ({savedProducts.length})</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close looklist">
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="drawer-body">
          {savedProducts.length === 0 ? (
            <div style={{ textAlign: 'center', margin: 'auto 0', padding: '2rem 1rem' }}>
              <p className="display-heading" style={{ fontSize: '1.5rem', marginBottom: '0.6rem' }}>
                Your Looklist is Empty
              </p>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-taupe)', marginBottom: '1.5rem' }}>
                Bookmark any piece you love across Serenity by Gayathri Dias or Serenity by
                Maleesha to inquire about your curated selection in a single message.
              </p>
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Continue Browsing
              </button>
            </div>
          ) : (
            savedProducts.map((item) => (
              <div key={item.id} className="looklist-item">
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    onClose();
                    onInspectProduct(item);
                  }}
                />
                <div>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.62rem',
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: 'var(--ink-stone)',
                    }}
                  >
                    {item.maisonLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onInspectProduct(item);
                    }}
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.12rem',
                      textAlign: 'left',
                      color: 'var(--ink-espresso)',
                      lineHeight: 1.2,
                      marginBlock: '0.2rem',
                    }}
                  >
                    {item.name}
                  </button>
                  <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--ink-taupe)' }}>
                    {item.fabric}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.name} from looklist`}
                  style={{ color: 'var(--ink-stone)', padding: '0.35rem' }}
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
              </div>
            ))
          )}
        </div>

        {savedProducts.length > 0 && (
          <div className="drawer-footer">
            <a
              href={whatsappShortlistUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              <MessageCircle size={15} strokeWidth={1.6} />
              Order Looklist via WhatsApp
            </a>
            <a href={emailShortlistUrl} className="btn btn-outline" style={{ width: '100%' }}>
              <Mail size={15} strokeWidth={1.6} />
              Email Looklist to Atelier
            </a>
            <button
              type="button"
              onClick={onClearAll}
              style={{
                fontSize: '0.7rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--ink-stone)',
                marginTop: '0.2rem',
              }}
            >
              Clear Shortlist
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
