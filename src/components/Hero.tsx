import { ArrowRight, MessageCircle } from 'lucide-react';
import { MaisonId, buildWhatsAppOrderLink } from '../data/catalog';

interface HeroProps {
  activeMaison: MaisonId;
  onSelectMaison: (maison: MaisonId, scrollToSection?: boolean) => void;
  onExploreCollection: (maison: MaisonId) => void;
}

const HERO_CHAPTERS: Record<
  MaisonId,
  {
    chapterNum: string;
    eyebrowLeft: string;
    eyebrowRight: string;
    title: string;
    lead: string;
    ctaPrimary: string;
    chapterLabel: string;
    image: string;
    imageAlt: string;
    badgeOverline: string;
    badgeTitle: string;
  }
> = {
  gayathri: {
    chapterNum: '01 / 02',
    eyebrowLeft: 'SERENITY BY GAYATHRI DIAS',
    eyebrowRight: 'THE INAUGURAL EDIT',
    title: 'Elegance in Every Look.',
    lead: 'An effortless study in fluid drape and quiet luxury. Woven Indo-Chic jacquards, handloom kaftans, radiant zari borders, and art-inspired silhouettes tailored from our Madiwela atelier.',
    ctaPrimary: 'Discover the Collection',
    chapterLabel: 'INDO-CHIC, HANDLOOM & RESORT KAFTANS',
    image: '/images/hero-gayathri.jpg',
    imageAlt: 'Serenity by Gayathri Dias — Apricot-Gold Indo-Chic Collection campaign portrait',
    badgeOverline: 'Flagship Campaign Look',
    badgeTitle: 'Apricot-Gold Indo-Chic Collection',
  },
  maleesha: {
    chapterNum: '02 / 02',
    eyebrowLeft: 'SERENITY BY MALEESHA',
    eyebrowRight: 'THE COASTAL RESORT EDIT',
    title: 'Romantic Minimalism.',
    lead: 'Discover thoughtfully curated everyday essentials, from effortlessly chic matching sets to versatile casual pieces. Designed for comfort, simplicity and timeless style, each piece brings a little elegance to your everyday wardrobe.',
    ctaPrimary: '',
    chapterLabel: 'EVERYDAY ESSENTIALS, MATCHING SETS & CASUALS',
    image: '/images/maleesha-ivory-wrap-1.jpg',
    imageAlt: 'Serenity by Maleesha — White Twist Front Strap Top coastal editorial',
    badgeOverline: 'Sister Label Capsule',
    badgeTitle: 'The Coastal Resort Edit',
  },
};

export function Hero({ activeMaison, onSelectMaison, onExploreCollection }: HeroProps) {
  const slide = HERO_CHAPTERS[activeMaison];
  const orderHref = buildWhatsAppOrderLink(
    `Hello Serenity Atelier, I would love to inquire about placing a private order from ${
      activeMaison === 'gayathri' ? 'Serenity by Gayathri Dias' : 'Serenity by Maleesha'
    }.`
  );

  return (
    <section id="top" className="hero-section" aria-label="Featured Campaign">
      <div className="hero-split">
        <div className="hero-copy-col">
          <div>
            <div className="hero-eyebrow">
              <span className="eyebrow eyebrow-gold">{slide.eyebrowLeft}</span>
              <span className="editorial-rule" aria-hidden="true" />
              <span className="eyebrow">{slide.eyebrowRight}</span>
            </div>

            <h1 className="hero-title">{slide.title}</h1>
            <p className="hero-lead">{slide.lead}</p>

            <div className="hero-actions">
              {activeMaison === 'gayathri' && slide.ctaPrimary && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onExploreCollection(activeMaison)}
                >
                  {slide.ctaPrimary}
                </button>
              )}
              <a
                href={orderHref}
                target="_blank"
                rel="noreferrer"
                className={activeMaison === 'maleesha' ? 'btn btn-outline' : 'btn-text'}
              >
                <MessageCircle size={15} strokeWidth={1.5} />
                Contact to Place an Order
                <ArrowRight size={14} strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div className="hero-footer-meta">
            <div className="hero-chapter">
              <strong>{slide.chapterNum}</strong>
              <span className="editorial-rule" aria-hidden="true" />
              <span>{slide.chapterLabel}</span>
            </div>

            <div className="hero-controls" aria-label="Switch Campaign Chapter">
              <button
                type="button"
                className={`hero-dot-btn ${activeMaison === 'gayathri' ? 'is-active' : ''}`}
                aria-label="Show Serenity by Gayathri Dias campaign"
                onClick={() => onSelectMaison('gayathri', false)}
              />
              <button
                type="button"
                className={`hero-dot-btn ${activeMaison === 'maleesha' ? 'is-active' : ''}`}
                aria-label="Show Serenity by Maleesha campaign"
                onClick={() => onSelectMaison('maleesha', false)}
              />
            </div>
          </div>
        </div>

        <div className="hero-media-col">
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.imageAlt}
            className={`hero-img ${activeMaison === 'maleesha' ? 'hero-img--maleesha' : ''}`}
          />
          <div className="hero-media-badge">
            <span>{slide.badgeOverline}</span>
            <strong>{slide.badgeTitle}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
