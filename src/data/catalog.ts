export type MaisonId = 'gayathri' | 'maleesha';

export type ProductCategory =
  | 'All'
  | 'Kaftans'
  | 'Two-Piece Sets'
  | 'Indo-Chic'
  | 'Outerwear'
  | 'Linen & Silk';

export interface Product {
  id: string;
  slug: string;
  name: string;
  maison: MaisonId;
  maisonLabel: string;
  category: Exclude<ProductCategory, 'All'>;
  edit: string;
  fabric: string;
  colorName: string;
  swatches: string[];
  silhouette: string;
  badge?: string;
  image: string;
  gallery: string[];
  description: string;
  craftNotes: string[];
  care: string;
  sizes: string[];
  pairWithIds?: string[];
}

export const ATELIER_CONTACT = {
  brandName: 'SERENITY™ Collective',
  domain: 'serenitycollective.shop',
  whatsappNumber: '94777445554',
  phonePrimaryDisplay: '+94 77 744 5554',
  phonePrimaryHref: 'tel:+94777445554',
  phoneSecondaryDisplay: '+94 11 440 4333',
  phoneSecondaryHref: 'tel:+94114404333',
  email: 'salongayathri@yahoo.com',
  addressLine1: 'No. 269, Thalawathugoda Road',
  addressLine2: 'Madiwela, Kotte, Sri Lanka',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61597227593786',
  hours: 'Monday – Saturday · 10:00 AM – 6:30 PM (Private Appointments Welcome)',
};

export function buildWhatsAppOrderLink(message: string): string {
  return `https://wa.me/${ATELIER_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildPieceWhatsAppLink(product: Product, size: string, customNote?: string): string {
  const lines = [
    `Hello Serenity Atelier,`,
    `I would like to inquire about placing an order for:`,
    `• Piece: ${product.name}`,
    `• Collection: ${product.maisonLabel} (${product.edit})`,
    `• Preferred Size: ${size}`,
  ];
  if (customNote && customNote.trim()) {
    lines.push(`• Notes: ${customNote.trim()}`);
  }
  lines.push(`Please share availability, pricing, and delivery details. Thank you.`);
  return buildWhatsAppOrderLink(lines.join('\n'));
}

export function buildPieceMailtoLink(product: Product, size: string, customNote?: string): string {
  const subject = `Private Order Inquiry — ${product.name} (${product.maisonLabel})`;
  const body = [
    `Hello Serenity Atelier,`,
    ``,
    `I would like to place a private order inquiry for the following piece:`,
    `Piece: ${product.name}`,
    `Collection: ${product.maisonLabel} — ${product.edit}`,
    `Preferred Size: ${size}`,
    customNote?.trim() ? `Notes: ${customNote.trim()}` : '',
    ``,
    `Please let me know pricing, fabric availability, and ordering steps.`,
    ``,
    `Warm regards,`,
  ]
    .filter((l, i, arr) => !(l === '' && arr[i - 1] === ''))
    .join('\n');

  return `mailto:${ATELIER_CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const PRODUCTS: Product[] = [
  /* =========================================================
     SECTION 01 — SERENITY BY GAYATHRI DIAS (13 PIECES)
     ========================================================= */
  {
    id: 'gd-champagne-zari-set',
    slug: 'champagne-silk-linen-zari-kaftan-set',
    name: 'Champagne Silk-Linen Zari Kaftan Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Two-Piece Sets',
    edit: 'The Champagne & Gold Edit',
    fabric: 'Silk-Linen Blend with Hand-Woven Zari',
    colorName: 'Champagne Sand & Antique Gold',
    swatches: ['#DFCBB2', '#F7F3ED', '#B5945B'],
    silhouette: 'Collared Kaftan & Matching Trousers',
    badge: 'Campaign Signature',
    image: '/images/prod-champagne-zari.jpg',
    gallery: [
      '/images/prod-champagne-zari.jpg',
      '/images/atelier-zari-macro.jpg',
      '/images/hero-gayathri.jpg',
    ],
    description:
      'Our flagship campaign silhouette. Cut from luminous champagne silk-linen and accented with bold woven metallic antique-gold zari stripes across the hem and wide cuffs, paired with coordinated relaxed trousers.',
    craftNotes: [
      'Signature V-neck collar placket with luminous champagne drape',
      'Hand-woven antique gold zari stripe borders at sleeves and hemline',
      'Includes matching relaxed tapered trousers for effortless resort-to-evening dressing',
    ],
    care: 'Dry clean recommended to preserve metallic zari lustre. Steam lightly on reverse.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-tissue-gold-set', 'gd-ivory-gold-set', 'gd-apricot-indochic'],
  },
  {
    id: 'gd-tissue-gold-set',
    slug: 'champagne-tissue-gold-zari-kaftan-set',
    name: 'Champagne Tissue-Gold Zari Kaftan Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Two-Piece Sets',
    edit: 'The Champagne & Gold Edit',
    fabric: 'Metallic Tissue Silk',
    colorName: 'Luminous Champagne Gold',
    swatches: ['#D4AF6A', '#E8D2A6', '#B5945B'],
    silhouette: 'Collared Draped Kaftan & Wide-Leg Trousers',
    badge: 'Atelier Favorite',
    image: '/images/prod-tissue-gold.jpg',
    gallery: ['/images/prod-tissue-gold.jpg', '/images/atelier-zari-macro.jpg'],
    description:
      'Spun from featherlight shimmering champagne-gold tissue silk with an architectural shirt collar and woven silver-gold botanical jacquard trim, styled with matching fluid wide-leg gold trousers.',
    craftNotes: [
      'Luminous metallic tissue weave that catches golden-hour light gracefully',
      'Fine woven floral jacquard border framing the butterfly sleeves and asymmetric hem',
      'Coordinated wide-leg flowing gold trousers with comfort waist tailoring',
    ],
    care: 'Dry clean only. Store folded in breathable cotton garment bag.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-champagne-zari-set', 'gd-ivory-gold-set', 'gd-forest-floral-set'],
  },
  {
    id: 'gd-ivory-gold-set',
    slug: 'ivory-antique-gold-border-silk-kaftan-set',
    name: 'Ivory & Antique-Gold Border Silk Kaftan Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Two-Piece Sets',
    edit: 'The Champagne & Gold Edit',
    fabric: 'Luminous Ivory Silk-Satin',
    colorName: 'Warm Ivory & Burnished Gold',
    swatches: ['#F6F0E4', '#C59A45', '#DFCBB2'],
    silhouette: 'Butterfly Kaftan & Gold-Hemmed Trousers',
    badge: 'New Arrival',
    image: '/images/prod-ivory-gold-set.jpg',
    gallery: ['/images/prod-ivory-gold-set.jpg', '/images/atelier-zari-macro.jpg'],
    description:
      'An understated heirloom study in warm ivory silk-satin framed with crisp metallic antique-gold woven borders along the V-collar, sweeping drape edges, and coordinated elasticated satin trousers.',
    craftNotes: [
      'Fluid ivory satin kaftan with structured collar and gold-trimmed V-placket',
      'Continuous metallic antique-gold border outlining the draped side edges',
      'Matched with original cream satin trousers finished with gold-trimmed ankle cuffs',
    ],
    care: 'Dry clean or gentle cold silk hand wash. Cool iron on reverse.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-champagne-zari-set', 'gd-apricot-indochic', 'gd-tissue-gold-set'],
  },
  {
    id: 'gd-emerald-mauve-tassel',
    slug: 'emerald-mauve-tasseled-satin-kaftan',
    name: 'Emerald & Mauve Tasseled Satin Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'The Jewel & Satin Edit',
    fabric: 'Flowing Liquid Satin',
    colorName: 'Emerald Green & Dusty Mauve',
    swatches: ['#0E5A46', '#986C72', '#C59A45'],
    silhouette: 'Three-Quarter Asymmetric Kaftan',
    badge: 'Limited Edition',
    image: '/images/prod-emerald-tassel.jpg',
    gallery: ['/images/prod-emerald-tassel.jpg'],
    description:
      'Bold architectural colorblocking meets fluid motion. Vertically split in jewel-toned emerald and soft rose-mauve liquid satin, finished with handcrafted antique-gold hanging tassels along the handkerchief hem.',
    craftNotes: [
      'Precision center-seam vertical colorblock in lustrous emerald and dusty mauve satin',
      'Hand-finished antique gold silk-and-bead tassels suspended from the asymmetric hem',
      'Airy three-quarter draped kimono silhouette flattering every figure',
    ],
    care: 'Gentle cold hand wash or dry clean. Protect tassels during steaming.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-mustard-mocha-set', 'gd-emerald-brocade-maxi', 'gd-cobalt-art-kaftan'],
  },
  {
    id: 'gd-mustard-mocha-set',
    slug: 'mustard-gold-mocha-colorblock-kaftan-set',
    name: 'Mustard Gold & Mocha Colorblock Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'The Jewel & Satin Edit',
    fabric: 'Fluid Matte-Sheen Satin',
    colorName: 'Ochre Mustard & Cocoa Mauve',
    swatches: ['#B8860B', '#885D60', '#4A3B32'],
    silhouette: 'Three-Quarter Draped Kaftan (Optional Trouser Pairing)',
    image: '/images/prod-mustard-kaftan.jpg',
    gallery: ['/images/prod-mustard-kaftan.jpg'],
    description:
      'Warm saffron-mustard and cocoa-mauve converge in a sweeping three-quarter satin kaftan with sculptural handkerchief corners—effortless worn solo for coastal evenings or layered over matching mocha trousers.',
    craftNotes: [
      'High-drape colorblock satin cut for graceful movement and sculpted folds',
      'Clean boat neckline with effortless kimono sleeves',
      'Available standalone or tailored with matching cocoa-mauve ankle trousers on request',
    ],
    care: 'Dry clean or delicate cold wash; steam vertically.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-emerald-mauve-tassel', 'gd-tissue-gold-set', 'gd-camel-overcoat'],
  },
  {
    id: 'gd-cobalt-art-kaftan',
    slug: 'royal-cobalt-art-inspired-heritage-kaftan',
    name: 'Royal Cobalt Art-Inspired Heritage Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'Art-Inspired Heritage',
    fabric: 'Silk-Blend Artisan Weave',
    colorName: 'Royal Cobalt & Midnight Navy',
    swatches: ['#0B5ED7', '#1C224A', '#E09B2D'],
    silhouette: 'Knee-Length Kaftan with Navy Tailored Trousers',
    badge: 'Art Edition',
    image: '/images/prod-cobalt-kaftan.jpg',
    gallery: ['/images/prod-cobalt-kaftan.jpg'],
    description:
      'A wearable canvas celebrating Sri Lankan folk artistry. Vivid royal cobalt framed by deep midnight-navy side panels illuminates a painterly village and blooming botanical tree motif across the lower silhouette.',
    craftNotes: [
      'Original art-inspired village & botanical tree illustration panel',
      'Tailored midnight-navy contrast side wings and sleeve trims for elongating structure',
      'Discreet side pockets and optional matching tailored navy ankle trousers',
    ],
    care: 'Cold gentle hand wash inside out or dry clean.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-camel-overcoat', 'gd-obsidian-medallion', 'gd-noir-gingham'],
  },
  {
    id: 'gd-apricot-indochic',
    slug: 'apricot-gold-indo-chic-woven-kaftan-set',
    name: 'Apricot-Gold Indo-Chic Woven Kaftan Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Indo-Chic',
    edit: 'Elegant Indo-Chic Collection',
    fabric: 'Woven Cotton-Silk Jacquard',
    colorName: 'Warm Butter-Apricot & Gold',
    swatches: ['#F6DEC1', '#E2AE56', '#DFCBB2'],
    silhouette: 'Knee-Below Kaftan & Signature Trousers',
    badge: 'Indo-Chic',
    image: '/images/prod-apricot-indochic.jpg',
    gallery: ['/images/prod-apricot-indochic.jpg'],
    description:
      'Soft sunlit peach-apricot cotton-silk scattered with woven golden botanical motifs and anchored by an intricate floral medallion border along the sleeves and hem, complete with signature tailored trousers.',
    craftNotes: [
      'All-over woven golden leaf motifs on breathable peach-cream silk-cotton',
      'Intricate heirloom floral-wheel woven border framing cuffs and lower hem',
      'Paired with coordinated tailored ankle trousers for festive and daytime celebrations',
    ],
    care: 'Dry clean recommended to preserve woven gold motifs.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-ivory-floral-maxi', 'gd-ivory-gold-set', 'gd-champagne-zari-set'],
  },
  {
    id: 'gd-ivory-floral-maxi',
    slug: 'ivory-botanical-garden-embroidered-maxi-kaftan',
    name: 'Ivory Botanical Garden Embroidered Maxi Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Indo-Chic',
    edit: 'Elegant Indo-Chic Collection',
    fabric: 'Embroidered Silk-Crepe Blend',
    colorName: 'Soft Ivory, Rose Coral & Gold',
    swatches: ['#F4E6D8', '#D96459', '#B5945B'],
    silhouette: 'Full-Length Flowing Maxi Kaftan',
    image: '/images/prod-ivory-floral.jpg',
    gallery: ['/images/prod-ivory-floral.jpg'],
    description:
      'Romantic painterly blooms scattered across luminous ivory-blush fabric, elevated with richly embroidered antique-gold botanical border trims along the cascading sleeves and full-length flowing hemline.',
    craftNotes: [
      'Pastel botanical garden print in rose, terracotta, and sage hues',
      'Delicate gold thread embroidery framing the cuffs and sweeping side borders',
      'Effortless floor-grazing maxi drape suited for garden receptions and resort dinners',
    ],
    care: 'Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-apricot-indochic', 'gd-ivory-gold-set', 'ml-ivory-linen-maxi'],
  },
  {
    id: 'gd-emerald-brocade-maxi',
    slug: 'emerald-brocade-collar-maxi-kaftan',
    name: 'Emerald Brocade Collar-Neck Maxi Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'The Jewel & Satin Edit',
    fabric: 'Woven Brocade Yoke & Fluid Crepe',
    colorName: 'Deep Forest Emerald & Antique Gold',
    swatches: ['#124B36', '#B5945B', '#8A3B3B'],
    silhouette: 'Collared Full-Length Maxi Kaftan',
    image: '/images/prod-emerald-brocade.jpg',
    gallery: ['/images/prod-emerald-brocade.jpg'],
    description:
      'Tailored heritage meets effortless comfort. Featuring an antique-gold and rose-motif woven brocade upper yoke, crisp shirt collar, and a fluid deep-emerald maxi skirt designed with discreet side slits and pockets.',
    craftNotes: [
      'Classic shirt collar with open V-placket for refined daytime polish',
      'Original deep emerald weave embellished with pink and gold heritage medallions',
      'Breathable full-length drape with functional pockets and subtle hem side vents',
    ],
    care: 'Dry clean or gentle cold hand wash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-forest-floral-set', 'gd-emerald-mauve-tassel', 'gd-tissue-gold-set'],
  },
  {
    id: 'gd-forest-floral-set',
    slug: 'forest-floral-brocade-short-kaftan-gold-trousers',
    name: 'Forest Floral Short Kaftan & Gold Trouser Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Two-Piece Sets',
    edit: 'The Jewel & Satin Edit',
    fabric: 'Jacquard Floral Weave & Luminous Gold Tailoring',
    colorName: 'Hunter Green, Rose & Champagne Gold',
    swatches: ['#19472C', '#C95A6B', '#C9A45C'],
    silhouette: 'Short Flowing Kaftan & Metallic Gold Trousers',
    image: '/images/prod-forest-floral.jpg',
    gallery: ['/images/prod-forest-floral.jpg'],
    description:
      'A festive contemporary pairing: an airy short draped kaftan in deep hunter green woven with rose-and-gold botanical crests, balanced by sleek tailored champagne-gold trousers.',
    craftNotes: [
      'Original deep green woven fabric accented with pink and antique-gold floral motifs',
      'Asymmetric draped short kaftan silhouette with discreet side pockets',
      'Matched with luminous tailored champagne-gold ankle trousers',
    ],
    care: 'Dry clean recommended.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-emerald-brocade-maxi', 'gd-tissue-gold-set', 'gd-champagne-zari-set'],
  },
  {
    id: 'gd-camel-overcoat',
    slug: 'camel-royal-indigo-embroidered-overcoat',
    name: 'Camel & Royal Indigo Embroidered Overcoat',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Outerwear',
    edit: 'Luxury Overcoat Collection',
    fabric: 'Structured Soft-Drape Woven Blend',
    colorName: 'Warm Camel Beige & Royal Cobalt',
    swatches: ['#C89F72', '#1C36A4', '#C59A45'],
    silhouette: 'H-Line Straight Longline Open Overcoat',
    badge: 'Signature Layer',
    image: '/images/prod-camel-overcoat.jpg',
    gallery: ['/images/prod-camel-overcoat.jpg'],
    description:
      'A commanding yet effortless everyday layering piece. Tailored in warm golden-camel with an elongated straight silhouette framed by striking royal-indigo border bands embroidered with antique gold medallions.',
    craftNotes: [
      'Clean architectural H-line open-front cut for versatile layering over denim or dresses',
      'Royal cobalt-blue placket, sleeve cuff, and hem bands with antique gold floral embroidery',
      'Fine artisan stitching designed for refined travel and transitional weather',
    ],
    care: 'Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-cobalt-art-kaftan', 'gd-noir-gingham', 'ml-structured-silk-set'],
  },
  {
    id: 'gd-obsidian-medallion',
    slug: 'obsidian-ivory-medallion-cotton-kaftan',
    name: 'Obsidian & Ivory Medallion Cotton Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'Monochrome Resort Edit',
    fabric: 'Breathable Fine Woven Cotton',
    colorName: 'Obsidian Black & Crisp Ivory',
    swatches: ['#1F1E1C', '#F7F3ED', '#8C847C'],
    silhouette: 'Full-Length Monochrome Draped Kaftan',
    image: '/images/prod-obsidian-kaftan.jpg',
    gallery: ['/images/prod-obsidian-kaftan.jpg'],
    description:
      'Timeless monochrome drama crafted for warm-weather ease. Pure obsidian-black breathable cotton printed with ivory botanical roundels and traced with crisp white contrast piping along its sweeping hem.',
    craftNotes: [
      'Premium breathable pure cotton woven for tropical comfort',
      'Graphic monochrome ivory floral medallion pattern throughout',
      'Crisp contrast ivory piping framing the cascading sleeves and hem splits',
    ],
    care: 'Gentle cold machine or hand wash. Line dry in shade.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-noir-gingham', 'gd-cobalt-art-kaftan', 'ml-ivory-linen-maxi'],
  },
  {
    id: 'gd-noir-gingham',
    slug: 'noir-gingham-artisan-cotton-kaftan',
    name: 'Noir Gingham Artisan Cotton Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'Monochrome Resort Edit',
    fabric: '100% Breathable Handloom-Feel Cotton',
    colorName: 'Charcoal Black & Chalk Ivory',
    swatches: ['#2F2D2B', '#D9D4CC', '#181818'],
    silhouette: 'Relaxed Asymmetric Kaftan with Black Trousers',
    image: '/images/prod-noir-gingham.jpg',
    gallery: ['/images/prod-noir-gingham.jpg'],
    description:
      'Effortless off-duty elegance in fine charcoal-and-ivory micro-gingham cotton. Tailored with a clean slit neckline, sweeping handkerchief drape, side pockets, and coordinated dark cuffed ankle trousers.',
    craftNotes: [
      'Lightweight, airy woven charcoal-and-ivory micro-check cotton',
      'Sculptural draped kimono profile with subtle side-seam pockets',
      'Styled with tailored black cuffed trousers for refined resort or city wear',
    ],
    care: 'Cold gentle wash; warm steam.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-obsidian-medallion', 'gd-camel-overcoat', 'ml-structured-silk-set'],
  },
  {
    id: 'gd-plum-ruffle-maxi',
    slug: 'royal-plum-ruffle-sleeve-satin-maxi-kaftan',
    name: 'Royal Plum Ruffle-Sleeve Satin Maxi Kaftan Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Two-Piece Sets',
    edit: 'The Jewel & Satin Edit',
    fabric: 'Lustrous Royal-Plum Liquid Satin',
    colorName: 'Deep Royal Plum & Onyx',
    swatches: ['#6B124F', '#8F1D68', '#1F1B1E'],
    silhouette: 'Collared Ruffle-Sleeve Maxi Kaftan & Matching Trousers',
    badge: 'Evening Signature',
    image: '/images/prod-plum-ruffle.jpg',
    gallery: ['/images/prod-plum-ruffle.jpg', '/images/prod-plum-portrait.jpg'],
    description:
      'Sculptural evening drama in deep magenta-plum satin. Designed with a tailored shirt collar, deep V-neckline accented by onyx beadwork, cascading statement ruffled sleeves along both edges, and matching fluid plum satin trousers.',
    craftNotes: [
      'Lustrous plum-purple liquid satin with sculptural cascading side ruffles',
      'Refined shirt collar and deep V-neckline styled with black beaded detailing',
      'Paired with coordinated wide-leg plum satin trousers with comfort elasticated waist',
    ],
    care: 'Dry clean recommended to maintain cascading ruffle shape.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-emerald-mauve-tassel', 'gd-mustard-mocha-set', 'gd-tissue-gold-set'],
  },
  {
    id: 'gd-lime-navy-ensemble',
    slug: 'lime-silk-midnight-navy-embroidered-ensemble',
    name: 'Lime Silk & Midnight Navy Embroidered Ensemble',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Indo-Chic',
    edit: 'Elegant Indo-Chic Collection',
    fabric: 'Luminous Silk with Multi-Thread Paisley Embroidery',
    colorName: 'Vibrant Lime Chartreuse, Midnight Navy & Gold',
    swatches: ['#8DB600', '#1C2552', '#C9A449'],
    silhouette: 'Embroidered Silk Kaftan Tunic & Gathered Long Skirt',
    badge: 'Festive Couture',
    image: '/images/prod-lime-navy-set.jpg',
    gallery: ['/images/prod-lime-navy-set.jpg', '/images/prod-lime-navy-detail.jpg'],
    description:
      'Radiant festive craftsmanship combining luminous chartreuse-lime silk with richly embroidered midnight-navy sleeve panels and antique gold zari borders, completed by a sweeping gathered silk long skirt.',
    craftNotes: [
      'Vibrant lime-green silk tunic accented with antique gold woven zari trim',
      'Contrasting deep navy silk sleeves & hem panel adorned with crimson, rose, and gold embroidery',
      'Matched with a flowing gathered lime-and-navy embroidered maxi skirt',
    ],
    care: 'Dry clean only to protect intricate metallic threadwork.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-apricot-indochic', 'gd-ivory-floral-maxi', 'gd-forest-floral-set'],
  },
  {
    id: 'gd-sunlit-palm-set',
    slug: 'sunlit-chartreuse-palm-botanical-kaftan-set',
    name: 'Sunlit Chartreuse & Palm Botanical Kaftan Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Two-Piece Sets',
    edit: 'Monochrome & Tropical Resort Edit',
    fabric: 'Breathable Batik-Inspired Resort Weave',
    colorName: 'Sunlit Saffron Yellow & Tropical Emerald',
    swatches: ['#F2C01D', '#1E7A3E', '#FAF6EE'],
    silhouette: 'Flowing Printed Resort Kaftan & Matching Cuffed Trousers',
    badge: 'Resort Capsule',
    image: '/images/prod-palm-kaftan.jpg',
    gallery: ['/images/prod-palm-kaftan.jpg'],
    description:
      'Sun-soaked Sri Lankan tropical artistry in golden saffron yellow and lush emerald palm fronds with subtle hand-crackle batik detail, paired with matching printed resort trousers for effortless island ease.',
    craftNotes: [
      'Bold emerald-palm and sunlit saffron batik-inspired tropical print',
      'Breezy draped resort kaftan silhouette with discreet pockets',
      'Includes matching elasticated-cuff printed trousers for complete resort styling',
    ],
    care: 'Cold gentle hand wash separately; line dry in shade.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-cobalt-art-kaftan', 'gd-noir-gingham', 'gd-obsidian-medallion'],
  },

  /* =========================================================
     SECTION 02 — SERENITY BY MALEESHA (THE LINEN & SILK EDIT)
     ========================================================= */
  {
    id: 'ml-ivory-linen-maxi',
    slug: 'ivory-linen-maxi-dress-by-maleesha',
    name: 'Ivory Washed-Linen Maxi Dress',
    maison: 'maleesha',
    maisonLabel: 'Serenity by Maleesha',
    category: 'Linen & Silk',
    edit: 'The Linen & Silk Edit',
    fabric: '100% Organic Washed Linen',
    colorName: 'Pure Alabaster Ivory',
    swatches: ['#FAF7F0', '#EBE3D5', '#DFCBB2'],
    silhouette: 'Minimalist Bias-Drape Maxi Dress',
    badge: 'By Maleesha',
    image: '/images/maleesha-ivory-maxi.jpg',
    gallery: ['/images/maleesha-ivory-maxi.jpg', '/images/atelier-linen-macro.jpg'],
    description:
      'An effortless study in romantic minimalism. Cut from sun-softened organic ivory linen with a delicate V-neckline, slender straps, and a fluid full-length A-line sweep crafted for warm coastal days.',
    craftNotes: [
      '100% breathable washed organic linen with natural slub texture',
      'Delicate minimalist straps and clean French-seamed interior finishing',
      'Made-to-order length customization available through our atelier',
    ],
    care: 'Cold gentle hand wash or dry clean; steam while slightly damp.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['ml-pleated-champagne-midi', 'ml-structured-silk-set', 'gd-champagne-zari-set'],
  },
  {
    id: 'ml-pleated-champagne-midi',
    slug: 'pleated-champagne-midi-skirt-silk-ensemble',
    name: 'Pleated Champagne Silk Midi Ensemble',
    maison: 'maleesha',
    maisonLabel: 'Serenity by Maleesha',
    category: 'Linen & Silk',
    edit: 'The Linen & Silk Edit',
    fabric: 'Luminous Champagne Mulberry Silk',
    colorName: 'Warm Champagne Mist',
    swatches: ['#E4D2BA', '#F5EFE6', '#B5945B'],
    silhouette: 'Knife-Pleated Midi Skirt & Relaxed Silk Shirt',
    badge: 'By Maleesha',
    image: '/images/maleesha-pleated-midi.jpg',
    gallery: ['/images/maleesha-pleated-midi.jpg', '/images/hero-maleesha.jpg'],
    description:
      'Architectural sunlit knife pleats meet whisper-soft champagne silk. Designed as a serene tonal pairing that moves with quiet luminosity from afternoon galleries to candlelit dining.',
    craftNotes: [
      'Precision sunray knife-pleated midi skirt with concealed side zipper',
      'Paired with a fluid tonal champagne silk shirt with mother-of-pearl buttons',
      'Available as a coordinated two-piece set or individual separates on inquiry',
    ],
    care: 'Dry clean only to preserve crisp pleating.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['ml-ivory-linen-maxi', 'ml-structured-silk-set', 'gd-ivory-gold-set'],
  },
  {
    id: 'ml-structured-silk-set',
    slug: 'structured-silk-top-washed-linen-trousers',
    name: 'Structured Silk Top & Linen Trouser Set',
    maison: 'maleesha',
    maisonLabel: 'Serenity by Maleesha',
    category: 'Linen & Silk',
    edit: 'The Linen & Silk Edit',
    fabric: 'Pearl-Lustre Silk & Tailored Flax Linen',
    colorName: 'Pearl Champagne & Natural Oat',
    swatches: ['#EFE6D8', '#D9CAB6', '#B5945B'],
    silhouette: 'Draped Boat-Neck Silk Top & Relaxed Linen Trousers',
    badge: 'By Maleesha',
    image: '/images/maleesha-silk-top.jpg',
    gallery: ['/images/maleesha-silk-top.jpg', '/images/atelier-linen-macro.jpg'],
    description:
      'Quiet-luxury tailoring stripped back to pure texture and proportion. A luminous short-sleeve champagne silk shell paired effortlessly with high-waisted wide-leg oat linen trousers.',
    craftNotes: [
      'Bias-cut pearl-champagne silk top with understated boat neckline',
      'Tailored natural oat-linen wide-leg trousers with deep side pockets',
      'Breathable resort-to-city capsule tailored to your preferred inseam',
    ],
    care: 'Dry clean top; gentle cold wash or dry clean trousers.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['ml-ivory-linen-maxi', 'ml-pleated-champagne-midi', 'gd-camel-overcoat'],
  },
];

export const CURATED_CATEGORIES = [
  {
    id: 'kaftan-atelier',
    title: 'The Kaftan Atelier',
    subtitle: 'Fluid, hand-finished silk, satin & heritage silhouettes',
    cta: 'Explore Kaftans',
    filterCategory: 'Kaftans' as ProductCategory,
    maison: 'gayathri' as MaisonId,
    image: '/images/prod-emerald-tassel.jpg',
  },
  {
    id: 'silk-zari-sets',
    title: 'Champagne & Zari Sets',
    subtitle: 'Luminous two-piece resort & occasion ensembles',
    cta: 'Explore Two-Piece Sets',
    filterCategory: 'Two-Piece Sets' as ProductCategory,
    maison: 'gayathri' as MaisonId,
    image: '/images/prod-tissue-gold.jpg',
  },
  {
    id: 'indo-chic-outerwear',
    title: 'Indo-Chic & Overcoats',
    subtitle: 'Artisanal embroidery, woven motifs & statement layers',
    cta: 'Discover Heritage Pieces',
    filterCategory: 'Indo-Chic' as ProductCategory,
    maison: 'gayathri' as MaisonId,
    image: '/images/prod-apricot-indochic.jpg',
  },
];
