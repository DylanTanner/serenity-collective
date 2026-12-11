import { ArrowRight } from 'lucide-react';

export function AtelierStory() {
  return (
    <section id="atelier" className="atelier-section" aria-labelledby="atelier-heading">
      <div className="container">
        <div className="atelier-grid">
          <div className="atelier-mosaic">
            <div className="atelier-img-primary">
              <img
                src="/images/prod-sandstone-handloom.jpg"
                alt="Serenity by Gayathri Dias — Detail defines elegance handloom weave and embroidery"
                loading="lazy"
              />
            </div>
            <div className="atelier-img-secondary">
              <img
                src="/images/prod-champagne-zari-flatlay.jpg"
                alt="Serenity by Gayathri Dias — Champagne silk-linen zari kaftan collar and cuff craftsmanship"
                loading="lazy"
              />
            </div>
          </div>

          <div className="atelier-story-copy">
            <span className="eyebrow eyebrow-gold">The Atelier &amp; Heritage</span>
            <h2 id="atelier-heading">Crafted for Calm Luminosity</h2>
            <p>
              Born in Madiwela, Kotte, Sri Lanka, <strong>Serenity Collective</strong> brings
              together two distinct creative voices under one roof: the ornate resortwear and
              signature kaftan artistry of <strong>Serenity by Gayathri Dias</strong>, and the
              sun-bleached restraint of <strong>Serenity by Maleesha</strong>.
            </p>
            <p>
              From luminous champagne silk-linen woven with antique gold zari borders to breathable
              handloom embroidery, woven Indo-Chic motifs, and hand-painted Sri Lankan heritage
              prints, every garment is finished with boutique care—never mass-produced.
            </p>
            <p>
              Because each piece is individually curated and available with bespoke length or fit
              adjustments, all orders are placed personally through our atelier concierge via
              WhatsApp, phone, email, or private visit at our Thalawathugoda Road boutique.
            </p>

            <a href="#contact" className="btn-text" style={{ marginTop: '0.5rem' }}>
              Book a Private Boutique Visit or Order Consultation
              <ArrowRight size={14} strokeWidth={1.5} />
            </a>

            <div className="atelier-pillars">
              <div className="atelier-pillar">
                <strong>Small-Batch</strong>
                <span>Curated textiles, woven zari trims &amp; hand-finished borders</span>
              </div>
              <div className="atelier-pillar">
                <strong>Made to Fit</strong>
                <span>Personal sizing guidance &amp; custom tailoring via concierge</span>
              </div>
              <div className="atelier-pillar">
                <strong>Worldwide</strong>
                <span>Islandwide Sri Lanka delivery &amp; international courier dispatch</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
