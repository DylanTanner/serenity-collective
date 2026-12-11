import syncedProductsData from './synced-products.json';

export type MaisonId = 'gayathri' | 'maleesha';

export type ProductCategory =
  | 'All'
  | 'Kaftans'
  | 'Two-Piece Sets'
  | 'Indo-Chic'
  | 'Outerwear'
  | 'Trousers'
  | 'Coastal Resort';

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

const BASE_PRODUCTS: Product[] = [
  /* =========================================================
     SECTION 01 — SERENITY BY GAYATHRI DIAS (12 CURATED PIECES)
     ========================================================= */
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
    silhouette: 'Fluid Draped Indo-Chic Kaftan & Signature Trouser',
    badge: 'Campaign Signature',
    image: '/images/prod-apricot-indochic.jpg',
    gallery: ['/images/prod-apricot-indochic.jpg'],
    description:
      'Our flagship Indo-Chic signature. Soft sunlit butter-apricot cotton-silk scattered with woven golden floral motifs and anchored by an intricate antique-gold medallion border along the sleeves and hem.',
    craftNotes: [
      'All-over woven golden leaf motifs on luminous peach-cream silk-cotton',
      'Intricate heirloom floral-wheel woven border framing cuffs and lower hem',
      'Pairs effortlessly with our Ivory Gold-Check Signature Kaftan Trouser',
    ],
    care: 'Dry clean recommended to preserve woven gold motifs.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-kaftan-trouser', 'gd-champagne-zari-set', 'gd-ivory-floral-maxi'],
  },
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
    silhouette: 'Collared Kaftan & Matching Cuffed Trousers',
    badge: 'Atelier Favorite',
    image: '/images/prod-champagne-zari.jpg',
    gallery: ['/images/prod-champagne-zari.jpg', '/images/prod-champagne-zari-flatlay.jpg'],
    description:
      'Cut from luminous champagne silk-linen and accented with bold woven metallic antique-gold zari stripes across the hem and wide sleeves, paired with coordinated elasticated-cuff trousers.',
    craftNotes: [
      'Signature V-neck collar placket with luminous champagne drape',
      'Hand-woven antique gold zari stripe borders at sleeves and hemline',
      'Includes matching relaxed cuffed trousers for effortless resort-to-evening dressing',
    ],
    care: 'Dry clean recommended to preserve metallic zari lustre. Steam lightly on reverse.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-apricot-indochic', 'gd-ivory-handloom-kaftan', 'gd-kaftan-trouser'],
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
    pairWithIds: ['gd-apricot-indochic', 'gd-ivory-floral-maxi', 'gd-cobalt-art-kaftan'],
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
    badge: 'Indo-Chic',
    image: '/images/prod-ivory-floral.jpg',
    gallery: [
      '/images/prod-ivory-floral.jpg',
      '/images/prod-ivory-floral-portrait.jpg',
      '/images/prod-ivory-floral-detail.jpg',
    ],
    description:
      'Romantic painterly blooms scattered across luminous ivory-blush fabric, elevated with richly embroidered antique-gold botanical border trims along the cascading sleeves and full-length flowing hemline.',
    craftNotes: [
      'Pastel botanical garden print in rose, terracotta, and teal hues',
      'Delicate gold thread embroidery framing the cuffs and sweeping side borders',
      'Effortless floor-grazing maxi drape suited for garden receptions and resort dinners',
    ],
    care: 'Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-apricot-indochic', 'gd-lime-navy-ensemble', 'ml-blush-toile-slip'],
  },
  {
    id: 'gd-sandstone-handloom',
    slug: 'sandstone-handloom-embroidered-motif-kaftan',
    name: 'Sandstone Handloom Embroidered Motif Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'The Handloom & Heritage Edit',
    fabric: 'Artisanal Textured Handloom Weave',
    colorName: 'Warm Sandstone Beige, Crimson & Indigo',
    swatches: ['#D7B892', '#C23532', '#264478'],
    silhouette: 'Relaxed Boat-Neck Handloom Kaftan',
    badge: 'Handloom Craft',
    image: '/images/prod-sandstone-handloom.jpg',
    gallery: ['/images/prod-sandstone-handloom.jpg'],
    description:
      'Detail defines elegance. Woven in breathable warm sandstone handloom textured with subtle tonal jacquard geometry and finished with vibrant crimson, cobalt, and indigo artisan embroidery motifs.',
    craftNotes: [
      'Exquisite textured natural-feel handloom weave with tonal geometric border',
      'Hand-finished crimson, sapphire, and indigo botanical and diamond embroidery accents',
      'Contrast printed inner neck facing for refined artisanal tailoring',
    ],
    care: 'Cold gentle hand wash or dry clean. Warm steam on reverse.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-ivory-handloom-kaftan', 'gd-kaftan-trouser', 'gd-camel-overcoat'],
  },
  {
    id: 'gd-ivory-handloom-kaftan',
    slug: 'ivory-handloom-woven-border-kaftan',
    name: 'Ivory Handloom Woven-Border Kaftan',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Kaftans',
    edit: 'The Handloom & Heritage Edit',
    fabric: 'Premium Breathable Handloom Blend',
    colorName: 'Sunlit Ivory Cream & Antique Gold',
    swatches: ['#F3E2C2', '#D4AE6E', '#FAF6EE'],
    silhouette: 'Relaxed V-Neck Flowing Handloom Kaftan',
    badge: 'New Arrival',
    image: '/images/prod-ivory-handloom-kaftan.jpg',
    gallery: ['/images/prod-ivory-handloom-kaftan.jpg'],
    description:
      'Airy quiet luxury crafted from a soft, breathable handloom blend dotted with subtle golden floral motifs and framed by a finely woven medallion border across the cuffs and sweeping V-neck silhouette.',
    craftNotes: [
      'Premium lightweight handloom blend designed for tropical breathability',
      'Clean tailored V-neckline with subtle all-over woven gold floral motifs',
      'Intricate antique-gold floral medallion woven border along sleeves and hem',
    ],
    care: 'Gentle cold hand wash or dry clean; steam vertically.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-kaftan-trouser', 'gd-sandstone-handloom', 'gd-champagne-zari-set'],
  },
  {
    id: 'gd-kaftan-trouser',
    slug: 'ivory-gold-check-signature-kaftan-trouser',
    name: 'Ivory Gold-Check Signature Kaftan Trouser',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Trousers',
    edit: 'The Handloom & Heritage Edit',
    fabric: 'Breathable Woven Ivory Cotton with Metallic Gold Grid',
    colorName: 'Warm Ivory Cream & Gold Thread',
    swatches: ['#F7EAD7', '#D4AF6A', '#E8D8C3'],
    silhouette: 'Relaxed Tapered Elasticated-Cuff Kaftan Trouser',
    badge: 'Atelier Essential',
    image: '/images/prod-kaftan-trouser.jpg',
    gallery: ['/images/prod-kaftan-trouser.jpg'],
    description:
      'The perfect companion for all kaftans. Tailored in breathable warm ivory woven cotton laced with a delicate metallic gold-thread check, finished with a comfort elasticated waist and softly gathered ankle cuffs.',
    craftNotes: [
      'Fine breathable ivory weave interwoven with delicate metallic gold windowpane checks',
      'Soft smocked elasticated waistband and gathered ankle cuffs for graceful drape',
      'Versatile neutral staple designed to pair seamlessly with every Serenity kaftan',
    ],
    care: 'Gentle cold hand wash inside out; cool iron on reverse.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-apricot-indochic', 'gd-ivory-handloom-kaftan', 'gd-sandstone-handloom'],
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
    gallery: ['/images/prod-cobalt-kaftan.jpg', '/images/prod-cobalt-kaftan-hanger.jpg'],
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
    gallery: ['/images/prod-camel-overcoat.jpg', '/images/prod-camel-overcoat-pose2.jpg'],
    description:
      'A commanding yet effortless everyday layering piece. Tailored in warm golden-camel with an elongated straight silhouette framed by striking royal-indigo border bands embroidered with antique gold medallions.',
    craftNotes: [
      'Clean architectural H-line open-front cut for versatile layering over denim or dresses',
      'Royal cobalt-blue placket, sleeve cuff, and hem bands with antique gold floral embroidery',
      'Fine artisan stitching designed for refined travel and transitional weather',
    ],
    care: 'Dry clean only.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-cobalt-art-kaftan', 'gd-noir-gingham', 'ml-ivory-wrap-set'],
  },
  {
    id: 'gd-sunlit-palm-set',
    slug: 'sunlit-chartreuse-palm-botanical-kaftan-set',
    name: 'Sunlit Chartreuse & Palm Botanical Kaftan Set',
    maison: 'gayathri',
    maisonLabel: 'Serenity by Gayathri Dias',
    category: 'Two-Piece Sets',
    edit: 'Tropical Resort Edit',
    fabric: 'Breathable Batik-Inspired Resort Weave',
    colorName: 'Sunlit Saffron Yellow & Tropical Emerald',
    swatches: ['#F2C01D', '#1E7A3E', '#FAF6EE'],
    silhouette: 'Flowing Printed Resort Kaftan & Matching Cuffed Trousers',
    badge: 'Resort Capsule',
    image: '/images/prod-palm-kaftan.jpg',
    gallery: [
      '/images/prod-palm-kaftan.jpg',
      '/images/prod-palm-kaftan-detail.jpg',
      '/images/prod-palm-kaftan-portrait.jpg',
    ],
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
    gallery: ['/images/prod-obsidian-kaftan.jpg', '/images/prod-obsidian-kaftan-hanger.jpg'],
    description:
      'Timeless monochrome drama crafted for warm-weather ease. Pure obsidian-black breathable cotton printed with ivory botanical roundels and traced with crisp white contrast piping along its sweeping hem.',
    craftNotes: [
      'Premium breathable pure cotton woven for tropical comfort',
      'Graphic monochrome ivory floral medallion pattern throughout',
      'Crisp contrast ivory piping framing the cascading sleeves and hem splits',
    ],
    care: 'Gentle cold machine or hand wash. Line dry in shade.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-noir-gingham', 'gd-cobalt-art-kaftan', 'ml-azure-floral-coord'],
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
    gallery: ['/images/prod-noir-gingham.jpg', '/images/prod-noir-gingham-hanger.jpg'],
    description:
      'Effortless off-duty elegance in fine charcoal-and-ivory micro-gingham cotton. Tailored with a clean slit neckline, sweeping handkerchief drape, side pockets, and coordinated dark cuffed ankle trousers.',
    craftNotes: [
      'Lightweight, airy woven charcoal-and-ivory micro-check cotton',
      'Sculptural draped kimono profile with subtle side-seam pockets',
      'Styled with tailored black cuffed trousers for refined resort or city wear',
    ],
    care: 'Cold gentle wash; warm steam.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['gd-obsidian-medallion', 'gd-camel-overcoat', 'ml-ivory-wrap-set'],
  },

  /* =========================================================
     SECTION 02 — SERENITY BY MALEESHA (THE COASTAL RESORT EDIT)
     ========================================================= */
  {
    id: 'ml-azure-floral-coord',
    slug: 'floral-cami-top-and-corset-skirt-by-maleesha',
    name: 'Floral Cami Top & Corset Skirt',
    maison: 'maleesha',
    maisonLabel: 'Serenity by Maleesha',
    category: 'Coastal Resort',
    edit: 'The Coastal Resort Edit',
    fabric: 'Crisp Breathable Botanical-Print Cotton Poplin',
    colorName: 'Sky Azure & Soft Ivory',
    swatches: ['#7DC4EB', '#FAF8F4', '#4B99C8'],
    silhouette: 'Tie-Front Floral Cami Top & High-Waist Corset Mini Skirt',
    badge: 'By Maleesha',
    image: '/images/maleesha-azure-full.jpg',
    gallery: ['/images/maleesha-azure-full.jpg', '/images/maleesha-azure-detail.jpg'],
    description:
      'Sun-drenched coastal romance in painterly sky-blue and ivory botanical toile. Pairs a sweetheart tie-front floral cami top with a structured high-waist corset mini skirt finished with a delicate front slit.',
    craftNotes: [
      'Structured sweetheart floral cami bodice with adjustable center tie detail',
      'Tailored high-waist corset mini skirt with subtle front hem slit',
      'Crafted from breathable warm-weather cotton poplin for island escapes',
    ],
    care: 'Cold gentle hand wash; cool steam on reverse.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['ml-blush-toile-slip', 'ml-ivory-wrap-set'],
  },
  {
    id: 'ml-blush-toile-slip',
    slug: 'floral-split-thigh-cami-dress-by-maleesha',
    name: 'Floral Split Thigh Cami Dress',
    maison: 'maleesha',
    maisonLabel: 'Serenity by Maleesha',
    category: 'Coastal Resort',
    edit: 'The Coastal Resort Edit',
    fabric: 'Soft Woven Floral Toile with Delicate Eyelash Lace',
    colorName: 'Pastel Blush Rose & Pure Ivory',
    swatches: ['#F6B8D0', '#FCF9F6', '#E58FB1'],
    silhouette: 'Body-Skimming Sweetheart Lace-Trim Split Thigh Cami Dress',
    badge: 'By Maleesha',
    image: '/images/maleesha-blush-side.jpg',
    gallery: [
      '/images/maleesha-blush-side.jpg',
      '/images/maleesha-blush-front.jpg',
      '/images/maleesha-blush-back.jpg',
    ],
    description:
      'Soft pastel rose botanicals meet effortless coastal allure. This figure-skimming floral split thigh cami dress is framed by delicate scalloped white lace along the sweetheart bustline, slender straps, and a clean open-back silhouette.',
    craftNotes: [
      'Delicate white lace edging tracing the contoured sweetheart cami neckline',
      'Slender rouleau shoulder straps with a graceful open-back coastal cut',
      'Fluid midi silhouette with a flattering thigh split designed for beachfront-to-dinner dressing',
    ],
    care: 'Cold gentle hand wash separately; lay flat or line dry in shade.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['ml-azure-floral-coord', 'ml-ivory-wrap-set'],
  },
  {
    id: 'ml-ivory-wrap-set',
    slug: 'white-twist-front-strap-top-by-maleesha',
    name: 'White Twist Front Strap Top',
    maison: 'maleesha',
    maisonLabel: 'Serenity by Maleesha',
    category: 'Coastal Resort',
    edit: 'The Coastal Resort Edit',
    fabric: 'Sculpted Double-Layered Cotton-Blend Jersey',
    colorName: 'Pure Chalk White',
    swatches: ['#FFFFFF', '#485B78', '#DFE3E8'],
    silhouette: 'Twist-Front Crossover Crop Top with Crisscross Strap Back',
    badge: 'By Maleesha',
    image: '/images/maleesha-ivory-wrap-1.jpg',
    gallery: [
      '/images/maleesha-ivory-wrap-1.jpg',
      '/images/maleesha-ivory-wrap-2.jpg',
      '/images/maleesha-ivory-wrap-back.jpg',
    ],
    description:
      'Clean coastal minimalism anchored in sculptural tailoring. A crisp white twist-front cropped top featuring wide architectural straps and an open crisscross strap back—shown styled effortlessly with relaxed slate-blue coastal trousers.',
    craftNotes: [
      'Flattering ruched twist-front bodice in crisp chalk white',
      'Architectural wide shoulder straps crossing cleanly across an open back',
      'Effortless standalone resort separate that pairs seamlessly with high-waist linen or coastal trousers',
    ],
    care: 'Cold gentle wash; steam lightly.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit'],
    pairWithIds: ['ml-azure-floral-coord', 'ml-blush-toile-slip'],
  },
];

const SYNCED_PRODUCTS = (Array.isArray(syncedProductsData) ? syncedProductsData : []) as Product[];
const BASE_IDS = new Set(BASE_PRODUCTS.map((p) => p.id));

export const PRODUCTS: Product[] = [
  ...SYNCED_PRODUCTS.filter((p) => !BASE_IDS.has(p.id)),
  ...BASE_PRODUCTS,
];

export const CURATED_CATEGORIES = [
  {
    id: 'kaftan-atelier',
    title: 'The Kaftan Atelier',
    subtitle: 'Handloom weaves, monochrome cottons & art-inspired silhouettes',
    cta: 'Explore Kaftans',
    filterCategory: 'Kaftans' as ProductCategory,
    maison: 'gayathri' as MaisonId,
    image: '/images/prod-ivory-handloom-kaftan.jpg',
  },
  {
    id: 'silk-zari-sets',
    title: 'Champagne & Resort Sets',
    subtitle: 'Luminous zari-bordered sets & tropical palm capsules',
    cta: 'Explore Two-Piece Sets',
    filterCategory: 'Two-Piece Sets' as ProductCategory,
    maison: 'gayathri' as MaisonId,
    image: '/images/prod-champagne-zari.jpg',
  },
  {
    id: 'indo-chic-outerwear',
    title: 'Indo-Chic & Overcoats',
    subtitle: 'Artisanal embroidery, woven motifs & statement layers',
    cta: 'Discover Heritage Pieces',
    filterCategory: 'Indo-Chic' as ProductCategory,
    maison: 'gayathri' as MaisonId,
    image: '/images/prod-ivory-floral.jpg',
  },
];
