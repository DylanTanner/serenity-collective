import { ArrowRight, Bookmark } from 'lucide-react';
import { Product } from '../data/catalog';

interface MaleeshaEditorialBandProps {
  products: Product[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  showBanner?: boolean;
}

export function MaleeshaEditorialBand({
  products,
  savedIds,
  onToggleSave,
  onSelectProduct,
  showBanner = true,
}: MaleeshaEditorialBandProps) {
  return (
    <section
      id="maleesha-collection"
      className="maleesha-band"
      aria-labelledby="maleesha-heading"
    >
      <div className="container">
        {showBanner ? (
          <div className="maleesha-banner">
            <div className="maleesha-banner-copy">
              <span className="eyebrow eyebrow-gold">
                Section 02 &nbsp;·&nbsp; Sister Atelier
              </span>
              <h2 id="maleesha-heading">Serenity by Maleesha</h2>
              <div className="italic-sub">Romantic Minimalism — Everyday Essentials</div>
              <p>
                Discover thoughtfully curated everyday essentials, from effortlessly chic matching
                sets to versatile casual pieces. Designed for comfort, simplicity and timeless
                style, each piece brings a little elegance to your everyday wardrobe.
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
                src="/images/maleesha-azure-full.jpg"
                alt="Serenity by Maleesha — Floral Cami Top & Corset Skirt"
                loading="lazy"
              />
            </div>
          </div>
        ) : (
          <div className="collection-header">
            <div className="collection-breadcrumb">
              Section 02 &nbsp;/&nbsp; Serenity Collective &nbsp;/&nbsp; By Maleesha
            </div>
            <h2 id="maleesha-heading">Serenity by Maleesha</h2>
            <div className="gold-divider" aria-hidden="true" />
            <p>
              Discover thoughtfully curated everyday essentials, from effortlessly chic matching
              sets to versatile casual pieces. Designed for comfort, simplicity and timeless style,
              each piece brings a little elegance to your everyday wardrobe.
            </p>
          </div>
        )}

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
