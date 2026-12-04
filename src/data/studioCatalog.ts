import type { StudioService, StudioStylist } from '../types/studio';

export const STUDIO_IMAGE_MAP: Record<string, string> = {
  hero_salon: '/src/assets/images/hero_salon_interior_1796422101178.jpg',
  salon_wash: '/src/assets/images/salon_experience_wash_1796423375071.jpg',
  svc_balayage: '/src/assets/images/service_balayage_color_1796422100762.jpg',
  svc_cut: '/src/assets/images/service_precision_cut_1796422101430.jpg',
  svc_botanical: '/src/assets/images/service_botanical_treatment_1796422102357.jpg',
  svc_gloss: '/src/assets/images/editorial_gloss_waves_1796423375458.jpg',
  svc_bridal: '/src/assets/images/gallery_bridal_chignon_1796423375031.jpg',
  sty_elena: '/src/assets/images/stylist_elena_vance_1796422102917.jpg',
  sty_marcus: '/src/assets/images/stylist_marcus_chen_1796422103726.jpg',
  sty_camille: '/src/assets/images/stylist_camille_sato_1796423372838.jpg',
  trans_before: '/src/assets/images/transformation_before_1796423372986.jpg',
  trans_after: '/src/assets/images/transformation_after_1796423373739.jpg',
};

export const DEFAULT_SERVICES: StudioService[] = [
  {
    id: 'svc_precision_cut',
    name: 'Architectural Precision Cut',
    category: 'Cut & Styling',
    description:
      'Bespoke dry and wet sculpting tailored to bone structure, natural fall, and effortless daily grow-out.',
    durationMinutes: 75,
    priceCents: 14500,
    featured: true,
    active: true,
    imageKey: 'svc_cut',
  },
  {
    id: 'svc_balayage_color',
    name: 'Signature Dimensional Balayage',
    category: 'Color & Balayage',
    description:
      'Hand-painted sun-lit ribbons calibrated with bond-building gloss for seamless, low-maintenance luminance.',
    durationMinutes: 165,
    priceCents: 32000,
    featured: true,
    active: true,
    imageKey: 'svc_balayage',
  },
  {
    id: 'svc_botanical_ritual',
    name: 'Hinoki & Rosemary Scalp Ritual',
    category: 'Botanical Treatments',
    description:
      'Micro-mist steam infusion, cold-pressed botanical elixir massage, and mineral clay detoxification.',
    durationMinutes: 60,
    priceCents: 13500,
    featured: true,
    active: true,
    imageKey: 'svc_botanical',
  },
  {
    id: 'svc_gloss_toning',
    name: 'Luminous Ammonia-Free Gloss',
    category: 'Color & Balayage',
    description:
      'Translucent tonal refinement and amino-lipid sealing to restore mirror shine between full color sessions.',
    durationMinutes: 60,
    priceCents: 12000,
    featured: false,
    active: true,
    imageKey: 'svc_gloss',
  },
  {
    id: 'svc_editorial_blowout',
    name: 'Bridal & Silk Chignon Artistry',
    category: 'Editorial & Bridal',
    description:
      'Sculpted editorial updo or tension-dried waves finished with weightless camellia oil for black-tie engagements.',
    durationMinutes: 90,
    priceCents: 19500,
    featured: false,
    active: true,
    imageKey: 'svc_bridal',
  },
  {
    id: 'svc_keratin_infusion',
    name: 'Botanical Silk Smoothing Infusion',
    category: 'Botanical Treatments',
    description:
      'Formaldehyde-free glyoxylic and oat protein smoothing ritual that tames frizz while preserving natural body.',
    durationMinutes: 150,
    priceCents: 29500,
    featured: false,
    active: true,
    imageKey: 'svc_botanical',
  },
];

export const DEFAULT_STYLISTS: StudioStylist[] = [
  {
    id: 'sty_elena_vance',
    name: 'Elena Vance',
    roleTitle: 'Master Colorist & Co-Founder',
    bio: 'Trained in Paris and Milan, Elena specializes in lived-in dimensional color, corrective glossing, and organic pigment formulation.',
    specialties: ['Dimensional Balayage', 'Color Correction', 'Luminous Brunettes'],
    yearsExperience: 14,
    active: true,
    imageKey: 'sty_elena',
  },
  {
    id: 'sty_marcus_chen',
    name: 'Marcus Chen',
    roleTitle: 'Creative Cut Director',
    bio: 'Known for architectural French bobs and tailored texture, Marcus shapes hair to move naturally without heavy daily styling.',
    specialties: ['Precision Bobs', 'Dry-Cut Texture', 'Editorial Styling'],
    yearsExperience: 11,
    active: true,
    imageKey: 'sty_marcus',
  },
  {
    id: 'sty_camille_sato',
    name: 'Camille Sato',
    roleTitle: 'Holistic Scalp & Texture Specialist',
    bio: 'Combining Japanese head-spa methodology with botanical chemistry, Camille restores hair integrity from follicle to tip.',
    specialties: ['Head-Spa Rituals', 'Curly Architecture', 'Bond Repair'],
    yearsExperience: 9,
    active: true,
    imageKey: 'sty_camille',
  },
];

export interface GalleryLook {
  id: string;
  title: string;
  category: 'Balayage & Color' | 'Precision Cuts' | 'Bridal & Editorial' | 'The Studio';
  stylistName: string;
  imageKey: string;
  caption: string;
  aspect: 'portrait' | 'landscape';
}

export const STUDIO_GALLERY: GalleryLook[] = [
  {
    id: 'gal_1',
    title: 'Espresso & Honey Ribbons',
    category: 'Balayage & Color',
    stylistName: 'Elena Vance',
    imageKey: 'svc_balayage',
    caption: 'Hand-painted warmth calibrated with amino-lipid glossing for twelve-week grow-out.',
    aspect: 'landscape',
  },
  {
    id: 'gal_2',
    title: 'Sculpted Silk Bridal Chignon',
    category: 'Bridal & Editorial',
    stylistName: 'Marcus Chen',
    imageKey: 'svc_bridal',
    caption: 'Low tension editorial twist paired with natural face-framing tendrils.',
    aspect: 'portrait',
  },
  {
    id: 'gal_3',
    title: 'Architectural Chin-Length Bob',
    category: 'Precision Cuts',
    stylistName: 'Marcus Chen',
    imageKey: 'svc_cut',
    caption: 'Dry-detailed baseline engineered for effortless swing and zero bulk.',
    aspect: 'landscape',
  },
  {
    id: 'gal_4',
    title: 'Copper Chestnut Sculpted Waves',
    category: 'Balayage & Color',
    stylistName: 'Elena Vance',
    imageKey: 'svc_gloss',
    caption: 'Ammonia-free copper glaze finished with cold-pressed camellia serum.',
    aspect: 'landscape',
  },
  {
    id: 'gal_5',
    title: 'Travertine Wash Sanctuary',
    category: 'The Studio',
    stylistName: 'Camille Sato',
    imageKey: 'salon_wash',
    caption: 'Custom carved travertine basins and micro-mist botanical head-spa lounge.',
    aspect: 'landscape',
  },
  {
    id: 'gal_6',
    title: 'Pacific Heights Styling Suite',
    category: 'The Studio',
    stylistName: 'Luxe Hair Studio',
    imageKey: 'hero_salon',
    caption: 'Three sunlit chairs paced for quiet, unhurried one-on-one craftsmanship.',
    aspect: 'landscape',
  },
  {
    id: 'gal_7',
    title: 'Botanical Apothecary Ritual',
    category: 'The Studio',
    stylistName: 'Camille Sato',
    imageKey: 'svc_botanical',
    caption: 'Small-batch rosemary, hinoki, and argan infusions mixed fresh before every scalp treatment.',
    aspect: 'landscape',
  },
  {
    id: 'gal_8',
    title: 'Champagne Balayage Correction',
    category: 'Balayage & Color',
    stylistName: 'Elena Vance',
    imageKey: 'trans_after',
    caption: 'Four-hour corrective lift and neutral beige toning restoring silky uniformity.',
    aspect: 'landscape',
  },
];

export interface StudioTestimonial {
  id: string;
  guestName: string;
  serviceTag: string;
  stylistName: string;
  quote: string;
  outcome: string;
}

export const STUDIO_TESTIMONIALS: StudioTestimonial[] = [
  {
    id: 'rev_1',
    guestName: 'Genevieve Laurent',
    serviceTag: 'Signature Dimensional Balayage',
    stylistName: 'Elena Vance',
    quote:
      'After years of brassy highlights elsewhere, Elena mapped out a softer espresso root melt that still looks intentional three months later.',
    outcome: '14-week seamless grow-out with zero breakage',
  },
  {
    id: 'rev_2',
    guestName: 'Claire Takahashi',
    serviceTag: 'Architectural Precision Cut',
    stylistName: 'Marcus Chen',
    quote:
      'Marcus spent twenty minutes studying how my hair falls dry before making a single cut. It air-dries into shape every morning.',
    outcome: 'Cut styling time down from 35 minutes to 5 minutes',
  },
  {
    id: 'rev_3',
    guestName: 'Sloane Whitaker',
    serviceTag: 'Hinoki & Rosemary Scalp Ritual',
    stylistName: 'Camille Sato',
    quote:
      'The travertine wash lounge feels like an architectural spa. My scalp dryness cleared after the first steam infusion.',
    outcome: 'Restored curl bounce and lasting hydration',
  },
];

export interface StudioOffer {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  savingsLabel: string;
  serviceId: string;
}

export const STUDIO_OFFERS: StudioOffer[] = [
  {
    id: 'offer_first_visit',
    eyebrow: 'New Guest Invitation',
    title: 'Complimentary Botanical Gloss with Precision Cut',
    description:
      'First-time guests booking an Architectural Precision Cut receive a tailored clear amino-lipid shine glaze during their wash ritual.',
    savingsLabel: '$65 Value Included',
    serviceId: 'svc_precision_cut',
  },
  {
    id: 'offer_color_care',
    eyebrow: 'Seasonal Pairing',
    title: 'Balayage & Bond-Repair Scalp Ritual Pairing',
    description:
      'Pair Signature Dimensional Balayage with our Hinoki micro-mist post-color seal for lasting pigment brilliance.',
    savingsLabel: 'Save $45 on Combined Session',
    serviceId: 'svc_balayage_color',
  },
];

export interface StudioFaq {
  id: string;
  question: string;
  answer: string;
}

export const STUDIO_FAQS: StudioFaq[] = [
  {
    id: 'faq_1',
    question: 'What is included in my initial consultation?',
    answer:
      'Every appointment begins with a complimentary 15-minute diagnostic conversation covering hair porosity, past color history, daily styling habits, and maintenance horizon before any shears or color touch your hair.',
  },
  {
    id: 'faq_2',
    question: 'Are your color formulations ammonia-free and gentle on sensitized hair?',
    answer:
      'Yes. We formulate exclusively with ammonia-free alkaline oil colors, plant-derived amino-lipid bond builders, and cold-pressed botanical glosses to preserve cuticle elasticity.',
  },
  {
    id: 'faq_3',
    question: 'How far in advance should I reserve a weekend or balayage session?',
    answer:
      'We recommend reserving 2 to 3 weeks ahead for Friday through Sunday appointments or extended color transformations. You can view open slots and reschedule directly in your Client Portal.',
  },
  {
    id: 'faq_4',
    question: 'What is your rescheduling and cancellation policy?',
    answer:
      'Appointments may be rescheduled or cancelled directly through your Luxe Hair Studio portal up to 24 hours prior to your reserved time without any fee.',
  },
];

export const STUDIO_TIME_SLOTS = [
  '09:30',
  '10:45',
  '12:00',
  '13:30',
  '15:00',
  '16:15',
  '17:30',
] as const;

export function getUpcomingStudioDates(count = 21): { iso: string; label: string; weekday: string; dayNum: string }[] {
  const results: { iso: string; label: string; weekday: string; dayNum: string }[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);

  while (results.length < count) {
    if (cursor.getDay() !== 1) {
      const yyyy = cursor.getFullYear();
      const mm = String(cursor.getMonth() + 1).padStart(2, '0');
      const dd = String(cursor.getDate()).padStart(2, '0');
      results.push({
        iso: `${yyyy}-${mm}-${dd}`,
        weekday: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
        label: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        dayNum: dd,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return results;
}
