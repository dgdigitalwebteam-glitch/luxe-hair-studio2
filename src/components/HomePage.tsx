import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import {
  STUDIO_FAQS,
  STUDIO_GALLERY,
  STUDIO_OFFERS,
  STUDIO_TESTIMONIALS,
} from '../data/studioCatalog';
import { SERVICE_CATEGORIES, formatDuration, formatPriceCents } from '../lib/validation';
import type { ServiceCategory, StudioService, StudioStylist } from '../types/studio';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import type { StudioView } from './Header';
import { StudioMedia } from './StudioMedia';

interface HomePageProps {
  services: StudioService[];
  stylists: StudioStylist[];
  onNavigate: (view: StudioView, opts?: { category?: ServiceCategory; sectionId?: string }) => void;
  onBook: (opts?: { serviceId?: string; stylistId?: string }) => void;
  onSelectServiceDetails: (service: StudioService) => void;
}

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
};

export function HomePage({
  services,
  stylists,
  onNavigate,
  onBook,
  onSelectServiceDetails,
}: HomePageProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(STUDIO_FAQS[0]?.id ?? '');
  const [activePricingCategory, setActivePricingCategory] = useState<ServiceCategory>('Cut & Styling');
  const [reviewIdx, setReviewIdx] = useState(0);

  const featuredServices = services.slice(0, 3);
  const pricingServices = services.filter((s) => s.category === activePricingCategory);
  const activeReview = STUDIO_TESTIMONIALS[reviewIdx] ?? STUDIO_TESTIMONIALS[0];

  return (
    <div>
      {/* B. CINEMATIC FULL-WIDTH HERO */}
      <section className="relative min-h-[76vh] lg:min-h-[84vh] flex items-end bg-[#211B1B] overflow-hidden">
        <motion.div
          initial={{ scale: 1.05, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <StudioMedia
            imageKey="hero_salon"
            alt="Luxe Hair Studio sunlit architectural interior with travertine stations"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#211B1B]/90 via-[#211B1B]/45 to-[#211B1B]/25" />
        </motion.div>

        <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl space-y-5"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#C39A70] font-medium">
              Pacific Heights · San Francisco Atelier
            </p>
            <h1 className="font-display text-[clamp(2.6rem,5.2vw,4.75rem)] leading-[1.03] font-normal text-[#F8F4EE] text-balance">
              Where Beautiful Hair Meets Exceptional Artistry.
            </h1>
            <p className="text-base sm:text-lg text-[#F8F4EE]/85 leading-relaxed max-w-xl">
              Discover personalized hair experiences, expert styling and timeless beauty at LUXE HAIR STUDIO.
            </p>
            <div className="pt-3 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onBook()}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#70243C] text-[#F8F4EE] text-sm font-medium hover:bg-[#571B2E] transition-colors whitespace-nowrap shrink-0"
              >
                Book Appointment
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="px-6 py-3.5 border border-[#F8F4EE]/45 text-[#F8F4EE] text-sm font-medium hover:bg-[#F8F4EE]/10 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Services
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* C. MINIMAL TRUST INDICATORS (IVORY #F8F4EE) */}
      <section className="bg-[#F8F4EE] border-b border-[#E8DCD0] py-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-display text-3xl text-[#211B1B] tabular-nums">15 min</p>
            <p className="text-xs text-[#6E645E] mt-1">Diagnostic consult included with every visit</p>
          </div>
          <div>
            <p className="font-display text-3xl text-[#211B1B] tabular-nums">100%</p>
            <p className="text-xs text-[#6E645E] mt-1">Ammonia-free &amp; botanical color formulations</p>
          </div>
          <div>
            <p className="font-display text-3xl text-[#211B1B] tabular-nums">4.98 / 5</p>
            <p className="text-xs text-[#6E645E] mt-1">Verified guest satisfaction across 640+ visits</p>
          </div>
          <div>
            <p className="font-display text-3xl text-[#211B1B] tabular-nums">3 Suites</p>
            <p className="text-xs text-[#6E645E] mt-1">Unhurried private pacing with zero rush</p>
          </div>
        </div>
      </section>

      {/* D. EDITORIAL SALON INTRODUCTION (WHITE #FFFFFF) */}
      <section id="about-studio" className="bg-white py-20 lg:py-24 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div {...fadeUp} className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden border border-[#E8DCD0] bg-[#E8DCD0]">
              <StudioMedia
                imageKey="salon_wash"
                alt="Luxe Hair Studio travertine hair spa and wash sanctuary"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div {...fadeUp} className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium">
              The Atelier Philosophy
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] leading-[1.08] text-balance">
              Restorative craftsmanship grounded in calm architectural space.
            </h2>
            <p className="text-sm sm:text-base text-[#6E645E] leading-relaxed">
              We replaced noisy salon floors with sunlit travertine stations, carved stone wash
              basins, and bespoke botanical chemistry. Every silhouette is shaped dry to honor your
              natural movement weeks after you leave our chair.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate('stylists')}
                className="text-sm font-medium text-[#70243C] underline underline-offset-4 decoration-[#C39A70] hover:text-[#571B2E]"
              >
                Meet Our Master Stylists
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="text-sm font-medium text-[#211B1B] hover:text-[#70243C] transition-colors"
              >
                View Studio Gallery
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* E. PREMIUM SERVICE CARDS (IVORY #F8F4EE) */}
      <section className="bg-[#F8F4EE] py-20 lg:py-24 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#E8DCD0]">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-2">
                Curated Offerings
              </p>
              <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] text-balance">
                Signature Salon Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#70243C] hover:text-[#571B2E] whitespace-nowrap shrink-0"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredServices.map((svc, idx) => (
              <motion.article
                key={svc.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="group bg-white border border-[#E8DCD0] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#E8DCD0] border-b border-[#E8DCD0]">
                    <StudioMedia
                      imageKey={svc.imageKey}
                      alt={svc.name}
                      fallbackLabel={svc.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <p className="text-xs text-[#6E645E] tabular-nums">
                      {svc.category} · {formatDuration(svc.durationMinutes)} ·{' '}
                      <span className="font-medium text-[#211B1B]">
                        {formatPriceCents(svc.priceCents)}
                      </span>
                    </p>
                    <h3 className="font-display text-2xl text-[#211B1B]">{svc.name}</h3>
                    <p className="text-sm text-[#6E645E] leading-relaxed">{svc.description}</p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onBook({ serviceId: svc.id })}
                    className="flex-1 py-2.5 px-4 bg-[#70243C] text-[#F8F4EE] text-xs font-medium hover:bg-[#571B2E] transition-colors whitespace-nowrap"
                  >
                    Book Service
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectServiceDetails(svc)}
                    className="py-2.5 px-4 border border-[#E8DCD0] text-xs font-medium text-[#211B1B] hover:border-[#211B1B] transition-colors whitespace-nowrap"
                  >
                    Details
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* F. SIGNATURE TREATMENTS (DEEP BURGUNDY #70243C) */}
      <section className="bg-[#70243C] text-[#F8F4EE] py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div {...fadeUp} className="lg:col-span-5 space-y-6">
            <p className="text-xs uppercase tracking-[0.18em] text-[#C39A70] font-medium">
              Signature Treatments
            </p>
            <h2 className="font-display text-4xl sm:text-5xl leading-[1.08] text-[#F8F4EE] text-balance">
              Hinoki Steam &amp; Luminous Ammonia-Free Glossing
            </h2>
            <p className="text-sm sm:text-base text-[#F8F4EE]/85 leading-relaxed">
              Our restorative rituals pair Japanese micro-mist scalp therapy with cold-pressed
              camellia lipids—reviving hair fiber elasticity while sealing mirror-like dimensional
              shine.
            </p>
            <div className="pt-2 space-y-3 border-t border-[#F8F4EE]/20 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-[#F8F4EE]/15">
                <span>Hinoki &amp; Rosemary Scalp Ritual</span>
                <span className="font-mono text-xs tabular-nums text-[#C39A70]">60 min · $135</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#F8F4EE]/15">
                <span>Luminous Ammonia-Free Gloss</span>
                <span className="font-mono text-xs tabular-nums text-[#C39A70]">60 min · $120</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>Botanical Silk Smoothing Infusion</span>
                <span className="font-mono text-xs tabular-nums text-[#C39A70]">150 min · $295</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onBook({ serviceId: 'svc_botanical_ritual' })}
              className="px-6 py-3 bg-[#F8F4EE] text-[#211B1B] text-xs uppercase tracking-[0.1em] font-medium hover:bg-[#E8DCD0] transition-colors"
            >
              Reserve Botanical Ritual
            </button>
          </motion.div>

          <motion.div {...fadeUp} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#F8F4EE]/20">
              <StudioMedia
                imageKey="svc_botanical"
                alt="Botanical amber glass hair elixir and stoneware ritual bowl"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] sm:mt-8 overflow-hidden border border-[#F8F4EE]/20">
              <StudioMedia
                imageKey="svc_gloss"
                alt="Luminous copper-chestnut sculpted waves with botanical gloss"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* G. EXPERT STYLIST PROFILES (WHITE #FFFFFF) */}
      <section className="bg-white py-20 lg:py-24 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#E8DCD0]">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-2">
                The Artisans
              </p>
              <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] text-balance">
                Meet Our Master Stylists
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stylists')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#70243C] hover:text-[#571B2E] whitespace-nowrap shrink-0"
            >
              View Full Profiles &amp; Portfolios
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {stylists.slice(0, 3).map((stylist, idx) => (
              <motion.article
                key={stylist.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="bg-[#F8F4EE] border border-[#E8DCD0] flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[3/4] overflow-hidden border-b border-[#E8DCD0] bg-[#E8DCD0]">
                    <StudioMedia
                      imageKey={stylist.imageKey}
                      alt={`${stylist.name} — ${stylist.roleTitle}`}
                      fallbackLabel={stylist.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <p className="text-xs text-[#6E645E] tabular-nums">
                      {stylist.roleTitle} · {stylist.yearsExperience} yrs experience
                    </p>
                    <h3 className="font-display text-2xl text-[#211B1B]">{stylist.name}</h3>
                    <p className="text-sm text-[#6E645E] leading-relaxed">{stylist.bio}</p>
                    <p className="text-xs text-[#211B1B]/80 pt-1">
                      {stylist.specialties.join(' · ')}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => onBook({ stylistId: stylist.id })}
                    className="w-full py-2.5 px-4 border border-[#211B1B] bg-white text-xs font-medium text-[#211B1B] hover:bg-[#70243C] hover:border-[#70243C] hover:text-[#F8F4EE] transition-colors"
                  >
                    Book with {stylist.name.split(' ')[0]}
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* H. BEFORE-AND-AFTER TRANSFORMATION GALLERY (IVORY #F8F4EE) */}
      <section className="bg-[#F8F4EE] py-20 lg:py-24 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <BeforeAfterSlider />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium">
              Color Correction Study
            </p>
            <h2 className="font-display text-4xl text-[#211B1B] text-balance">
              From Brassy Grow-Out to Seamless Champagne Dimension
            </h2>
            <p className="text-sm sm:text-base text-[#6E645E] leading-relaxed">
              Four-hour corrective micro-balayage by Master Colorist Elena Vance. Neutralizing warm
              mid-lengths with bond-building glaze restored natural movement and reflective cuticle
              smoothness.
            </p>
            <div className="pt-2 border-t border-[#E8DCD0] text-xs text-[#6E645E] space-y-1.5">
              <p>Service: Signature Dimensional Balayage + Amino Gloss</p>
              <p>Formula: 20-vol clay lightener · Neutral beige 8N/9V root melt</p>
            </div>
            <button
              type="button"
              onClick={() => onBook({ serviceId: 'svc_balayage_color', stylistId: 'sty_elena_vance' })}
              className="px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs uppercase tracking-[0.08em] font-medium hover:bg-[#571B2E] transition-colors"
            >
              Book Color Consultation
            </button>
          </div>
        </div>
      </section>

      {/* I. SALON EXPERIENCE SHOWCASE (WHITE #FFFFFF) */}
      <section className="bg-white py-20 lg:py-24 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl pb-12">
            <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-2">
              The Guest Journey
            </p>
            <h2 className="font-display text-4xl text-[#211B1B] text-balance">
              Three Unhurried Chapters of Every Visit
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 bg-[#F8F4EE] border border-[#E8DCD0] space-y-3">
              <span className="font-display text-3xl text-[#C39A70]">01</span>
              <h3 className="font-display text-2xl text-[#211B1B]">Diagnostic Mapping</h3>
              <p className="text-sm text-[#6E645E] leading-relaxed">
                Over organic hojicha tea, your stylist inspects dry growth patterns, scalp balance,
                and color undertone before recommending a clear plan and transparent quote.
              </p>
            </div>
            <div className="p-7 bg-[#F8F4EE] border border-[#E8DCD0] space-y-3">
              <span className="font-display text-3xl text-[#C39A70]">02</span>
              <h3 className="font-display text-2xl text-[#211B1B]">Botanical Wash Ritual</h3>
              <p className="text-sm text-[#6E645E] leading-relaxed">
                Recline in our travertine wash sanctuary for a tension-releasing acupressure massage
                and micro-mist steam treatment customized to your strand porosity.
              </p>
            </div>
            <div className="p-7 bg-[#F8F4EE] border border-[#E8DCD0] space-y-3">
              <span className="font-display text-3xl text-[#C39A70]">03</span>
              <h3 className="font-display text-2xl text-[#211B1B]">Dry Architectural Finish</h3>
              <p className="text-sm text-[#6E645E] leading-relaxed">
                Every cut is refined dry after styling so the silhouette holds effortlessly between
                appointments, paired with a recorded home-care note in your Client Portal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* J. ELEGANT PRICING SECTION (IVORY #F8F4EE) */}
      <section className="bg-[#F8F4EE] py-20 lg:py-24 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E8DCD0]">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-2">
                Transparent Investment
              </p>
              <h2 className="font-display text-4xl text-[#211B1B]">Service Pricing Ledger</h2>
            </div>

            <div
              role="tablist"
              aria-label="Pricing categories"
              className="flex flex-wrap gap-1.5 p-1 bg-[#E8DCD0]/70 border border-[#E8DCD0]"
            >
              {SERVICE_CATEGORIES.map((category) => {
                const active = activePricingCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActivePricingCategory(category)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#70243C] text-[#F8F4EE]'
                        : 'text-[#211B1B]/80 hover:text-[#211B1B]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[#E8DCD0] bg-white border border-t-0 border-[#E8DCD0]">
            {pricingServices.length === 0 ? (
              <p className="p-8 text-sm text-[#6E645E]">
                No services listed under this category yet.
              </p>
            ) : (
              pricingServices.map((svc) => (
                <div
                  key={svc.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F4EE]/50 transition-colors"
                >
                  <div className="space-y-1 max-w-2xl">
                    <h3 className="font-display text-2xl text-[#211B1B]">{svc.name}</h3>
                    <p className="text-sm text-[#6E645E]">{svc.description}</p>
                  </div>
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right">
                      <p className="font-mono text-sm font-medium text-[#211B1B] tabular-nums">
                        {formatPriceCents(svc.priceCents)}
                      </p>
                      <p className="text-xs text-[#6E645E] tabular-nums">
                        {formatDuration(svc.durationMinutes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBook({ serviceId: svc.id })}
                      className="px-4 py-2 border border-[#70243C] text-xs font-medium text-[#70243C] hover:bg-[#70243C] hover:text-[#F8F4EE] transition-colors whitespace-nowrap"
                    >
                      Reserve
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* K. CUSTOMER REVIEW SECTION (DEEP BURGUNDY #70243C) */}
      <section className="bg-[#70243C] text-[#F8F4EE] py-20 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#C39A70] font-medium">
              Client Reflections
            </p>
            <h2 className="font-display text-4xl text-[#F8F4EE] text-balance">
              Words from Our Chairs
            </h2>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                aria-label="Previous client review"
                onClick={() =>
                  setReviewIdx(
                    (i) => (i - 1 + STUDIO_TESTIMONIALS.length) % STUDIO_TESTIMONIALS.length
                  )
                }
                className="p-2.5 border border-[#F8F4EE]/30 hover:border-[#C39A70] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next client review"
                onClick={() => setReviewIdx((i) => (i + 1) % STUDIO_TESTIMONIALS.length)}
                className="p-2.5 border border-[#F8F4EE]/30 hover:border-[#C39A70] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs tabular-nums text-[#F8F4EE]/75 ml-2">
                0{reviewIdx + 1} / 0{STUDIO_TESTIMONIALS.length}
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 bg-[#571B2E]/65 border border-[#F8F4EE]/15 p-8 sm:p-10 space-y-6">
            <blockquote className="font-display text-2xl sm:text-3xl leading-snug text-[#F8F4EE]">
              “{activeReview.quote}”
            </blockquote>
            <div className="pt-4 border-t border-[#F8F4EE]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-medium text-sm text-[#F8F4EE]">{activeReview.guestName}</p>
                <p className="text-[#C39A70]">
                  {activeReview.serviceTag} · Stylist: {activeReview.stylistName}
                </p>
              </div>
              <p className="text-[#F8F4EE]/80">{activeReview.outcome}</p>
            </div>
          </div>
        </div>
      </section>

      {/* L. SPECIAL OFFERS (WHITE #FFFFFF) */}
      <section className="bg-white py-20 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="max-w-xl pb-10">
            <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-2">
              Seasonal Invitations
            </p>
            <h2 className="font-display text-4xl text-[#211B1B]">Curated Studio Pairings</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {STUDIO_OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="p-8 bg-[#F8F4EE] border border-[#E8DCD0] flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <span className="uppercase tracking-[0.14em] text-[#70243C] font-medium">
                      {offer.eyebrow}
                    </span>
                    <span className="font-mono text-[#6E645E]">{offer.savingsLabel}</span>
                  </div>
                  <h3 className="font-display text-3xl text-[#211B1B]">{offer.title}</h3>
                  <p className="text-sm text-[#6E645E] leading-relaxed">{offer.description}</p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onBook({ serviceId: offer.serviceId })}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium hover:bg-[#571B2E] transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Reserve This Pairing
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* M. INSTAGRAM-INSPIRED IMAGE GALLERY (IVORY #F8F4EE) */}
      <section className="bg-[#F8F4EE] py-20 border-b border-[#E8DCD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-2">
                @luxehairstudio.sf
              </p>
              <h2 className="font-display text-4xl text-[#211B1B]">Inside the Atelier</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#70243C] hover:text-[#571B2E]"
            >
              Open Full Gallery &amp; Lightbox
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {STUDIO_GALLERY.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('gallery')}
                className="group relative aspect-[4/5] overflow-hidden border border-[#E8DCD0] bg-[#E8DCD0] text-left"
              >
                <StudioMedia
                  imageKey={item.imageKey}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#211B1B]/85 via-[#211B1B]/40 to-transparent text-[#F8F4EE] opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                  <p className="text-[11px] uppercase tracking-[0.1em] text-[#C39A70]">
                    {item.category}
                  </p>
                  <p className="font-display text-lg leading-tight">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* N. FAQ ACCORDION (WHITE #FFFFFF) */}
      <section id="studio-faq" className="bg-white py-20 border-b border-[#E8DCD0]">
        <div className="max-w-[920px] mx-auto px-4 sm:px-6">
          <div className="pb-10">
            <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-2">
              Guest Guidance
            </p>
            <h2 className="font-display text-4xl text-[#211B1B]">Frequently Asked Questions</h2>
          </div>

          <div className="divide-y divide-[#E8DCD0] border-t border-b border-[#E8DCD0]">
            {STUDIO_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-2xl text-[#211B1B]">{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#70243C] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm text-[#6E645E] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* O. PREMIUM BOOKING CTA (DEEP BURGUNDY #70243C) */}
      <section className="bg-[#70243C] text-[#F8F4EE] py-20">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 text-center space-y-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C39A70] font-medium">
            Reserve Your Chair
          </p>
          <h2 className="font-display text-4xl sm:text-5xl text-[#F8F4EE] text-balance">
            Step into quiet luxury and tailored hair artistry.
          </h2>
          <p className="text-sm sm:text-base text-[#F8F4EE]/85 max-w-xl mx-auto">
            Select your service, preferred master stylist, and real-time studio opening online in
            under two minutes.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onBook()}
              className="px-7 py-3.5 bg-[#F8F4EE] text-[#211B1B] text-sm font-medium hover:bg-[#E8DCD0] transition-colors"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className="px-6 py-3.5 border border-[#F8F4EE]/45 text-[#F8F4EE] text-sm font-medium hover:bg-[#F8F4EE]/10 transition-colors"
            >
              Open Client Portal
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
