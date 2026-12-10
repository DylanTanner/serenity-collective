import { ArrowRight, Bookmark } from 'lucide-react';
import { Product } from '../data/catalog';

interface MaleeshaEditorialBandProps {
  products: Product[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProduct: (product: Product) => void;
}

export function MaleeshaEditorialBand({
  products,
  savedIds,
  onToggleSave,
  onSelectProduct,
}: MaleeshaEditorialBandProps) {
  return (
    <section
      id="maleesha-collection"
      className="maleesha-band"
      aria-labelledby="maleesha-heading"
    >
      <div className="container">
        <div className="maleesha-banner">
          <div className="maleesha-banner-copy">
            <span className="eyebrow eyebrow-gold">
              Section 02 &nbsp;·&nbsp; Sister Atelier
            </span>
            <h2 id="maleesha-heading">Serenity by Maleesha</h2>
            <div className="italic-sub">Romantic Minimalism — The Linen &amp; Silk Edit</div>
            <p>
              A whisper-quiet sister capsule celebrating pure washed organic ivory linen, sunray
              champagne pleats, and bias-cut mulberry silk separates. Crafted to order with bespoke
              length and fit consultations.
            </p>
            <div>
              <a href="#contact" className="btn btn-outline">
                Inquire for Private Ordering
                <ArrowRight size={14} strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div className="maleesha-banner-media">
            <img
              src="/images/hero-maleesha.jpg"
              alt="Serenity by Maleesha — Romantic Minimalism Editorial"
              loading="lazy"
            />
          </div>
        </div>

        <div className="product-grid">
          {products.map((product) => {
            const isSaved = savedIds.includes(product.id);
            return (
              <article key={product.id} className="product-card">
                <div
                  className="product-card-media"
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${product.name}`}
                  onClick={() => onSelectProduct(product)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProduct(product);
                    }
                  }}
                >
                  <img src={product.image} alt={product.name} loading="lazy" />

                  {product.badge && <span className="product-badge">{product.badge}</span>}

                  <button
                    type="button"
                    className={`save-heart-btn ${isSaved ? 'is-saved' : ''}`}
                    aria-label={isSaved ? `Remove ${product.name} from Looklist` : `Save ${product.name} to Looklist`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(product.id);
                    }}
                  >
                    <Bookmark size={15} strokeWidth={1.6} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>

                  <div className="product-quick-bar">
                    <span className="product-quick-sizes">XS · S · M · L · Custom</span>
                    <span className="product-quick-cta">Inquire to Order →</span>
                  </div>
                </div>

                <div className="product-card-meta">
                  <span className="product-card-house">
                    {product.maisonLabel} · {product.edit}
                  </span>
                  <h3 className="product-card-title" onClick={() => onSelectProduct(product)}>
                    {product.name}
                  </h3>
                  <span className="product-card-fabric">{product.fabric}</span>

                  <div className="product-card-foot">
                    <button
                      type="button"
                      className="product-order-note"
                      onClick={() => onSelectProduct(product)}
                    >
                      Contact Atelier to Order
                    </button>
                    <div className="product-swatch-dots">
                      {product.swatches.map((hex, i) => (
                        <span
                          key={`${product.id}-sw-${i}`}
                          className="swatch-dot"
                          style={{ backgroundColor: hex }}
                          title={product.colorName}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
