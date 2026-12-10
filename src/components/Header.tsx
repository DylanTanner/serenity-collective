import { useState } from 'react';
import { Bookmark, Menu, MessageCircle, X } from 'lucide-react';
import { ATELIER_CONTACT, MaisonId, buildWhatsAppOrderLink } from '../data/catalog';

interface HeaderProps {
  activeMaison: MaisonId;
  onSelectMaison: (maison: MaisonId, scrollToSection?: boolean) => void;
  looklistCount: number;
  onOpenLooklist: () => void;
}

export function Header({
  activeMaison,
  onSelectMaison,
  looklistCount,
  onOpenLooklist,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const quickWhatsApp = buildWhatsAppOrderLink(
    'Hello Serenity Collective Atelier, I would like to inquire about placing a private order.'
  );

  const handleNavClick = () => setMobileOpen(false);

  return (
    <>
      <div className="announcement-bar">
        <div className="announcement-inner">
          <span>Private Atelier Orders</span>
          <span className="announcement-dot" aria-hidden="true">•</span>
          <span>Madiwela, Kotte &amp; Worldwide Delivery</span>
          <span className="announcement-dot" aria-hidden="true">•</span>
          <a href={quickWhatsApp} target="_blank" rel="noreferrer">
            WhatsApp Concierge: {ATELIER_CONTACT.phonePrimaryDisplay}
          </a>
        </div>
      </div>

      <header className="site-header">
        <div className="container">
          <div className="header-grid">
            {/* Left Editorial Nav */}
            <nav className="header-nav header-nav--left" aria-label="Primary Collections">
              <button
                type="button"
                className={`nav-link ${activeMaison === 'gayathri' ? 'is-active' : ''}`}
                onClick={() => onSelectMaison('gayathri', true)}
              >
                By Gayathri
              </button>
              <button
                type="button"
                className={`nav-link ${activeMaison === 'maleesha' ? 'is-active' : ''}`}
                onClick={() => onSelectMaison('maleesha', true)}
              >
                By Maleesha
              </button>
              <a className="nav-link" href="#curated">
                The Edits
              </a>
            </nav>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
            </button>

            {/* Centered Brand Lockup */}
            <a
              href="#top"
              className="brand-lockup"
              aria-label="Serenity Collective Home"
              onClick={() => onSelectMaison('gayathri', false)}
            >
              {activeMaison === 'gayathri' ? (
                <>
                  <img
                    src="/images/serenity-logo.png"
                    alt="SERENITY by Gayathri Dias"
                    className="brand-logo-img"
                  />
                  <span className="brand-tagline">Elegance in Every Look.</span>
                </>
              ) : (
                <>
                  <span className="brand-wordmark">
                    SERENITY<sup>™</sup>
                  </span>
                  <span className="brand-sub-row">by Maleesha</span>
                  <span className="brand-tagline">Romantic Minimalism.</span>
                </>
              )}
            </a>

            {/* Right Utility Nav */}
            <div className="header-nav header-nav--right">
              <a className="nav-link" href="#atelier">
                Atelier
              </a>
              <a className="nav-link" href="#contact">
                Order Inquiry
              </a>
              <button
                type="button"
                className="header-icon-btn"
                onClick={onOpenLooklist}
                aria-label={`Open saved looklist (${looklistCount} pieces)`}
              >
                <Bookmark size={16} strokeWidth={1.5} />
                <span className="sr-only">Saved Looklist</span>
                <span className="looklist-pill">{looklistCount}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        <nav
          className={`mobile-nav-sheet ${mobileOpen ? 'is-open' : ''}`}
          aria-label="Mobile Navigation"
        >
          <button
            type="button"
            className="nav-link"
            style={{ textAlign: 'left' }}
            onClick={() => {
              onSelectMaison('gayathri', true);
              handleNavClick();
            }}
          >
            01 · Serenity by Gayathri Dias
          </button>
          <button
            type="button"
            className="nav-link"
            style={{ textAlign: 'left' }}
            onClick={() => {
              onSelectMaison('maleesha', true);
              handleNavClick();
            }}
          >
            02 · Serenity by Maleesha
          </button>
          <a className="nav-link" href="#curated" onClick={handleNavClick}>
            Curated Categories
          </a>
          <a className="nav-link" href="#atelier" onClick={handleNavClick}>
            The Atelier &amp; Craftsmanship
          </a>
          <a className="nav-link" href="#contact" onClick={handleNavClick}>
            Contact Us to Place an Order
          </a>
          <a
            href={quickWhatsApp}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
            style={{ marginTop: '0.5rem' }}
          >
            <MessageCircle size={15} strokeWidth={1.6} />
            WhatsApp Atelier
          </a>
        </nav>

        {/* Signature Maison Switcher Strip */}
        <div className="maison-bar" role="tablist" aria-label="Serenity Collective Maisons">
          <div className="container maison-bar-inner">
            <button
              type="button"
              role="tab"
              aria-selected={activeMaison === 'gayathri'}
              className={`maison-tab ${activeMaison === 'gayathri' ? 'is-active' : ''}`}
              onClick={() => onSelectMaison('gayathri', false)}
            >
              <span>01 · Serenity by Gayathri Dias</span>
              <span className="maison-italic">Elegance in Every Look</span>
            </button>
            <span className="maison-divider" aria-hidden="true" />
            <button
              type="button"
              role="tab"
              aria-selected={activeMaison === 'maleesha'}
              className={`maison-tab ${activeMaison === 'maleesha' ? 'is-active' : ''}`}
              onClick={() => onSelectMaison('maleesha', false)}
            >
              <span>02 · Serenity by Maleesha</span>
              <span className="maison-italic">Romantic Minimalism</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
