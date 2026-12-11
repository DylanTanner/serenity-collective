import { ATELIER_CONTACT, MaisonId, ProductCategory } from '../data/catalog';

interface FooterProps {
  onSelectMaison: (maison: MaisonId, scrollToSection?: boolean) => void;
  onSelectCategory: (cat: ProductCategory) => void;
}

export function Footer({ onSelectMaison, onSelectCategory }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <img
              src="/images/serenity-collective-logo.png"
              alt="SERENITY collective"
              className="footer-brand-logo"
            />
            <span className="brand-tagline footer-brand-tagline">
              By Gayathri Dias &amp; Maleesha · Elegance in Every Look
            </span>
            <p className="footer-about">
              Luxury kaftans, hand-woven silk-linen sets, Indo-Chic couture, and romantic
              minimalist resortwear uniting <strong>Serenity by Gayathri Dias</strong> and{' '}
              <strong>Serenity by Maleesha</strong>.
            </p>
            <span className="eyebrow eyebrow-gold">{ATELIER_CONTACT.domain}</span>
          </div>

          <div>
            <h3 className="footer-heading">The Maisons</h3>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => onSelectMaison('gayathri', true)}>
                  Serenity by Gayathri Dias
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectMaison('maleesha', true)}>
                  Serenity by Maleesha
                </button>
              </li>
              <li>
                <a href="#atelier">The Atelier &amp; Craftsmanship</a>
              </li>
              <li>
                <a href="#contact">Private Order Concierge</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Collections</h3>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => onSelectCategory('Kaftans')}>
                  The Kaftan Atelier
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('Two-Piece Sets')}>
                  Champagne &amp; Zari Sets
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('Indo-Chic')}>
                  Indo-Chic Heritage
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('Outerwear')}>
                  Luxury Overcoats
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Boutique &amp; Orders</h3>
            <ul className="footer-links">
              <li>
                <a href={ATELIER_CONTACT.phonePrimaryHref}>
                  WhatsApp / Tel: {ATELIER_CONTACT.phonePrimaryDisplay}
                </a>
              </li>
              <li>
                <a href={ATELIER_CONTACT.phoneSecondaryHref}>
                  Boutique: {ATELIER_CONTACT.phoneSecondaryDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${ATELIER_CONTACT.email}`}>{ATELIER_CONTACT.email}</a>
              </li>
              <li style={{ fontSize: '0.85rem', color: 'var(--ink-taupe)', fontWeight: 300 }}>
                {ATELIER_CONTACT.addressLine1}, {ATELIER_CONTACT.addressLine2}
              </li>
              <li>
                <a href={ATELIER_CONTACT.facebookUrl} target="_blank" rel="noreferrer">
                  Facebook · Serenity by Gayathri Dias
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} SERENITY™ Collective — By Gayathri Dias &amp; By Maleesha.
            All rights reserved.
          </span>
          <span>Elegance in Every Look · Made-to-Order Atelier</span>
        </div>
      </div>
    </footer>
  );
}
