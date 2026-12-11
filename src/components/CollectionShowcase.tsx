import { Bookmark, Search } from 'lucide-react';
import { Product, ProductCategory } from '../data/catalog';

interface CollectionShowcaseProps {
  products: Product[];
  selectedCategory: ProductCategory;
  onCategoryChange: (cat: ProductCategory) => void;
  selectedEdit: string;
  onEditChange: (edit: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProduct: (product: Product) => void;
}

const GAYATHRI_CATEGORIES: ProductCategory[] = [
  'All',
  'Kaftans',
  'Two-Piece Sets',
  'Indo-Chic',
  'Outerwear',
  'Trousers',
];

export function CollectionShowcase({
  products,
  selectedCategory,
  onCategoryChange,
  selectedEdit,
  onEditChange,
  searchQuery,
  onSearchChange,
  savedIds,
  onToggleSave,
  onSelectProduct,
}: CollectionShowcaseProps) {
  const uniqueEdits = Array.from(new Set(products.map((p) => p.edit)));

  const filtered = products.filter((p) => {
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
    if (selectedEdit !== 'All' && p.edit !== selectedEdit) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${p.name} ${p.fabric} ${p.colorName} ${p.edit} ${p.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <section id="gayathri-collection" className="collection-section" aria-labelledby="gd-collection-title">
      <div className="container">
        <div className="collection-header">
          <div className="collection-breadcrumb">
            Section 01 &nbsp;/&nbsp; Serenity Collective &nbsp;/&nbsp; By Gayathri Dias
          </div>
          <img
            src="/images/serenity-logo.png"
            alt="SERENITY by Gayathri Dias"
            className="collection-emblem"
          />
          <h2 id="gd-collection-title" className="sr-only">Serenity by Gayathri Dias</h2>
          <div className="gold-divider" aria-hidden="true" />
          <p>
            A curated house of woven Indo-Chic couture, handloom kaftans, zari-bordered sets,
            signature kaftan trousers, and tailored overcoats. Every piece is made to order—contact
            our atelier directly for personal sizing and availability.
          </p>
        </div>

        {/* Sticky Filter & Edit Toolbar (Mirroring Mockup 02) */}
        <div className="filter-toolbar">
          <div className="filter-toolbar-inner">
            <div className="filter-pills" role="group" aria-label="Filter by garment category">
              {GAYATHRI_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${selectedCategory === cat ? 'is-active' : ''}`}
                  onClick={() => onCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="filter-controls-right">
              <label className="sr-only" htmlFor="edit-filter">
                Filter by collection edit
              </label>
              <select
                id="edit-filter"
                className="filter-select"
                value={selectedEdit}
                onChange={(e) => onEditChange(e.target.value)}
              >
                <option value="All">Edit: All Capsules</option>
                {uniqueEdits.map((ed) => (
                  <option key={ed} value={ed}>
                    {ed}
                  </option>
                ))}
              </select>

              <div className="filter-search-wrap">
                <Search size={14} strokeWidth={1.6} aria-hidden="true" />
                <input
                  type="search"
                  className="filter-search"
                  placeholder="Search color, fabric..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  aria-label="Search pieces"
                />
              </div>

              <span className="piece-count">
                {filtered.length} {filtered.length === 1 ? 'Piece' : 'Pieces'}
              </span>
            </div>
          </div>
        </div>

        {/* 3-Column Editorial Portrait Grid */}
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 1.5rem',
              border: '1px solid var(--border-champagne)',
              backgroundColor: 'var(--bg-ivory)',
            }}
          >
            <p className="display-heading" style={{ fontSize: '1.65rem', marginBottom: '0.75rem' }}>
              No pieces match that filter
            </p>
            <p style={{ color: 'var(--ink-taupe)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Reset filters to browse the full Serenity by Gayathri Dias atelier collection.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                onCategoryChange('All');
                onEditChange('All');
                onSearchChange('');
              }}
            >
              Reset Collection Filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => {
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
                      {product.maisonLabel} · {product.category}
                    </span>
                    <h3
                      className="product-card-title"
                      onClick={() => onSelectProduct(product)}
                    >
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
                      <div className="product-swatch-dots" aria-label={`Palette: ${product.colorName}`}>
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
        )}
      </div>
    </section>
  );
}
