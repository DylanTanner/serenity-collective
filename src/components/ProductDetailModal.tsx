import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ATELIER_CONTACT,
  PRODUCTS,
  Product,
  buildPieceMailtoLink,
  buildPieceWhatsAppLink,
} from '../data/catalog';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  isSaved,
  onToggleSave,
  onSelectProduct,
}: ProductDetailModalProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [customNote, setCustomNote] = useState('');
  const [openAccordion, setOpenAccordion] = useState<'craft' | 'care' | 'order'>('craft');

  useEffect(() => {
    if (!product) return;
    setActiveImage(0);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    setCustomNote('');
    setOpenAccordion('craft');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const gallery = product.gallery.length > 0 ? product.gallery : [product.image];
  const whatsappUrl = buildPieceWhatsAppLink(product, selectedSize, customNote);
  const mailtoUrl = buildPieceMailtoLink(product, selectedSize, customNote);

  const pairedProducts = (product.pairWithIds ?? [])
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="piece-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close piece details"
        >
          <X size={20} strokeWidth={1.5} />
        </button>

        {/* Left 7-Column Editorial Gallery */}
        <div className="modal-gallery-col">
          <div className="modal-main-img">
            <img src={gallery[activeImage] ?? product.image} alt={product.name} />
          </div>

          {gallery.length > 1 && (
            <div className="modal-thumbs" role="tablist" aria-label="Piece photos">
              {gallery.map((imgSrc, idx) => (
                <button
                  key={`${product.id}-img-${idx}`}
                  type="button"
                  className={`modal-thumb-btn ${activeImage === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveImage(idx)}
                  aria-label={`View photo ${idx + 1} of ${product.name}`}
                >
                  <img src={imgSrc} alt="" />
                </button>
              ))}
            </div>
          )}

          {pairedProducts.length > 0 && (
            <div style={{ marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
              <span className="eyebrow" style={{ display: 'block', marginBottom: '0.75rem' }}>
                Style the Look · Complementary Pieces
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                {pairedProducts.map((pair) => (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => onSelectProduct(pair)}
                    style={{ textAlign: 'left' }}
                  >
                    <div
                      style={{
                        aspectRatio: '3 / 4',
                        overflow: 'hidden',
                        border: '1px solid var(--border-subtle)',
                        marginBottom: '0.4rem',
                      }}
                    >
                      <img
                        src={pair.image}
                        alt={pair.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <span
                      style={{
                        display: 'block',
                        fontFamily: 'var(--font-display)',
                        fontSize: '0.92rem',
                        lineHeight: 1.2,
                        color: 'var(--ink-espresso)',
                      }}
                    >
                      {pair.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 5-Column Concierge Inquiry Panel */}
        <div className="modal-details-col">
          <div>
            <span className="eyebrow eyebrow-gold" style={{ display: 'block', marginBottom: '0.45rem' }}>
              {product.maisonLabel} &nbsp;·&nbsp; {product.edit}
            </span>
            <h2 id="piece-modal-title" className="modal-title">
              {product.name}
            </h2>
          </div>

          <div className="modal-order-status">
            <Sparkles size={13} strokeWidth={1.6} />
            Private Atelier Order · Contact Us to Order
          </div>

          <p className="modal-desc">{product.description}</p>

          {/* Colorway */}
          <div>
            <span className="eyebrow" style={{ display: 'block', marginBottom: '0.55rem' }}>
              Colorway: <strong style={{ color: 'var(--ink-espresso)', fontWeight: 500 }}>{product.colorName}</strong>
            </span>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              {product.swatches.map((hex, i) => (
                <span
                  key={`${product.id}-swatch-${i}`}
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    backgroundColor: hex,
                    border: '1px solid rgba(46, 41, 36, 0.25)',
                    boxShadow: 'inset 0 0 0 2px var(--bg-ivory)',
                  }}
                  title={product.colorName}
                />
              ))}
            </div>
          </div>

          {/* Size Preference */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
              <span className="eyebrow">Preferred Size / Tailoring</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--ink-taupe)' }}>{product.silhouette}</span>
            </div>
            <div className="size-grid">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`size-btn ${selectedSize === sz ? 'is-active' : ''}`}
                  onClick={() => setSelectedSize(sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Personalization Note */}
          <div className="form-field">
            <label htmlFor="piece-order-note">Optional Sizing / Styling Note</label>
            <input
              id="piece-order-note"
              type="text"
              placeholder="e.g., Custom length, trouser pairing, event date..."
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
            />
          </div>

          {/* Contact Us to Order CTA Stack (NO Online Checkout) */}
          <div className="modal-cta-stack">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              <MessageCircle size={16} strokeWidth={1.6} />
              Contact on WhatsApp to Order
            </a>

            <div className="modal-cta-row">
              <a href={ATELIER_CONTACT.phonePrimaryHref} className="btn btn-outline">
                <Phone size={14} strokeWidth={1.6} />
                Call {ATELIER_CONTACT.phonePrimaryDisplay}
              </a>
              <a href={mailtoUrl} className="btn btn-outline">
                <Mail size={14} strokeWidth={1.6} />
                Email Atelier
              </a>
            </div>

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%' }}
              onClick={() => onToggleSave(product.id)}
            >
              <Bookmark size={14} strokeWidth={1.6} fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved in Your Atelier Looklist' : 'Save Piece to Looklist'}
            </button>
          </div>

          {/* Editorial Accordions */}
          <div className="accordion-list">
            <div className="accordion-item">
              <button
                type="button"
                className="accordion-trigger"
                aria-expanded={openAccordion === 'craft'}
                onClick={() => setOpenAccordion(openAccordion === 'craft' ? 'care' : 'craft')}
              >
                <span>Craftsmanship &amp; Details</span>
                {openAccordion === 'craft' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openAccordion === 'craft' && (
                <div className="accordion-body">
                  <ul style={{ paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {product.craftNotes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="accordion-item">
              <button
                type="button"
                className="accordion-trigger"
                aria-expanded={openAccordion === 'care'}
                onClick={() => setOpenAccordion(openAccordion === 'care' ? 'order' : 'care')}
              >
                <span>Fabric &amp; Garment Care</span>
                {openAccordion === 'care' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openAccordion === 'care' && (
                <div className="accordion-body">
                  <p style={{ marginBottom: '0.4rem' }}>
                    <strong style={{ color: 'var(--ink-espresso)', fontWeight: 500 }}>Composition:</strong>{' '}
                    {product.fabric}
                  </p>
                  <p>{product.care}</p>
                </div>
              )}
            </div>

            <div className="accordion-item">
              <button
                type="button"
                className="accordion-trigger"
                aria-expanded={openAccordion === 'order'}
                onClick={() => setOpenAccordion(openAccordion === 'order' ? 'craft' : 'order')}
              >
                <span>How to Place an Order &amp; Delivery</span>
                {openAccordion === 'order' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {openAccordion === 'order' && (
                <div className="accordion-body">
                  <p style={{ marginBottom: '0.5rem' }}>
                    We take all orders personally through WhatsApp ({ATELIER_CONTACT.phonePrimaryDisplay}),
                    telephone ({ATELIER_CONTACT.phoneSecondaryDisplay}), email, or in person at our
                    boutique: {ATELIER_CONTACT.addressLine1}, {ATELIER_CONTACT.addressLine2}.
                  </p>
                  <p>
                    Islandwide Sri Lanka delivery and international express courier shipping are
                    arranged directly once your size and measurements are confirmed.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
