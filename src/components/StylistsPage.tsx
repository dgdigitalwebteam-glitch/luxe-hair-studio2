import { useState } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { STUDIO_GALLERY } from '../data/studioCatalog';
import type { StudioStylist } from '../types/studio';
import { StudioMedia } from './StudioMedia';

interface StylistsPageProps {
  stylists: StudioStylist[];
  onBookWithStylist: (stylistId: string) => void;
}

export function StylistsPage({ stylists, onBookWithStylist }: StylistsPageProps) {
  const [portfolioStylist, setPortfolioStylist] = useState<StudioStylist | null>(null);

  const activeStylists = stylists.filter((s) => s.active);

  const getStylistWorks = (stylistName: string) => {
    const first = stylistName.split(' ')[0].toLowerCase();
    const matches = STUDIO_GALLERY.filter((g) => g.stylistName.toLowerCase().includes(first));
    return matches.length > 0 ? matches : STUDIO_GALLERY.slice(0, 3);
  };

  return (
    <div className="bg-[#F8F4EE] min-h-screen">
      <section className="bg-white border-b border-[#E8DCD0] py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#70243C] font-medium">
            Creative Roster
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <h1 className="lg:col-span-7 font-display text-4xl sm:text-6xl text-[#211B1B] leading-[1.05] text-balance">
              Master Stylists &amp; Holistic Colorists.
            </h1>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#6E645E] leading-relaxed">
              Trained in Paris, Tokyo, and New York, our artists unite architectural form with
              botanical hair preservation.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-12">
          {activeStylists.map((stylist, idx) => (
            <motion.article
              key={stylist.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="bg-white border border-[#E8DCD0] grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div className="lg:col-span-5 aspect-[3/4] lg:aspect-auto bg-[#E8DCD0] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#E8DCD0]">
                <StudioMedia
                  imageKey={stylist.imageKey}
                  alt={`${stylist.name} portrait`}
                  fallbackLabel={stylist.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#70243C] font-medium tabular-nums">
                    {stylist.roleTitle} · {stylist.yearsExperience} Years Experience
                  </p>
                  <h2 className="font-display text-4xl text-[#211B1B]">{stylist.name}</h2>
                  <p className="text-sm sm:text-base text-[#6E645E] leading-relaxed max-w-2xl">
                    {stylist.bio}
                  </p>
                  <div className="pt-3 border-t border-[#E8DCD0]">
                    <p className="text-xs uppercase tracking-[0.1em] text-[#6E645E] mb-1.5">
                      Specialties
                    </p>
                    <p className="text-sm font-medium text-[#211B1B]">
                      {stylist.specialties.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => onBookWithStylist(stylist.id)}
                    className="px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs uppercase tracking-[0.08em] font-medium hover:bg-[#571B2E] transition-colors"
                  >
                    Book with {stylist.name.split(' ')[0]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortfolioStylist(stylist)}
                    className="px-5 py-3 border border-[#E8DCD0] text-xs font-medium text-[#211B1B] hover:border-[#211B1B] transition-colors"
                  >
                    View Portfolio
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Stylist Portfolio Modal */}
      {portfolioStylist && (
        <div
          className="fixed inset-0 z-50 bg-[#211B1B]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPortfolioStylist(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
        >
          <div
            className="bg-[#F8F4EE] border border-[#E8DCD0] max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E8DCD0]">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#70243C]">
                  Selected Portfolio
                </p>
                <h3 id="portfolio-modal-title" className="font-display text-3xl text-[#211B1B]">
                  {portfolioStylist.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPortfolioStylist(null)}
                aria-label="Close portfolio"
                className="p-2 border border-[#E8DCD0] bg-white text-[#211B1B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {getStylistWorks(portfolioStylist.name).map((look) => (
                <div key={look.id} className="bg-white border border-[#E8DCD0]">
                  <div className="aspect-[4/3] overflow-hidden bg-[#E8DCD0]">
                    <StudioMedia
                      imageKey={look.imageKey}
                      alt={look.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-xs text-[#70243C]">{look.category}</p>
                    <p className="font-display text-xl text-[#211B1B]">{look.title}</p>
                    <p className="text-xs text-[#6E645E]">{look.caption}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const id = portfolioStylist.id;
                  setPortfolioStylist(null);
                  onBookWithStylist(id);
                }}
                className="px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em]"
              >
                Book with {portfolioStylist.name.split(' ')[0]}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
