import { ArrowRight } from 'lucide-react';
import { CURATED_CATEGORIES, ProductCategory } from '../data/catalog';

interface CuratedCategoriesProps {
  onSelectCategory: (category: ProductCategory) => void;
}

export function CuratedCategories({ onSelectCategory }: CuratedCategoriesProps) {
  return (
    <section id="curated" className="curated-section" aria-labelledby="curated-heading">
      <div className="container">
        <div className="curated-grid">
          <div className="curated-intro">
            <span className="eyebrow eyebrow-gold">Curated Categories</span>
            <h2 id="curated-heading">The Resort &amp; Atelier Edit</h2>
            <p>
              Each silhouette is crafted in small batches and tailored to order—combining timeless
              Sri Lankan textile artistry with effortless modern drape.
            </p>
            <button
              type="button"
              className="btn-text"
              onClick={() => onSelectCategory('All')}
            >
              View All Pieces
              <ArrowRight size={14} strokeWidth={1.5} />
            </button>
          </div>

          {CURATED_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="category-card"
              onClick={() => onSelectCategory(cat.filterCategory)}
            >
              <div className="category-card-frame">
                <img src={cat.image} alt={cat.title} loading="lazy" />
              </div>
              <h3>{cat.title}</h3>
              <p>{cat.subtitle}</p>
              <span className="category-card-cta">
                {cat.cta}
                <ArrowRight size={13} strokeWidth={1.6} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
