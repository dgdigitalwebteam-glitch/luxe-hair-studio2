import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { SERVICE_CATEGORIES, formatDuration, formatPriceCents } from '../lib/validation';
import type { ServiceCategory, StudioService } from '../types/studio';
import { StudioMedia } from './StudioMedia';

interface ServicesPageProps {
  services: StudioService[];
  initialCategory?: ServiceCategory | 'All';
  onBookService: (serviceId: string) => void;
  onSelectServiceDetails: (service: StudioService) => void;
}

export function ServicesPage({
  services,
  initialCategory = 'All',
  onBookService,
  onSelectServiceDetails,
}: ServicesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>(
    initialCategory
  );
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return services.filter((svc) => {
      if (!svc.active) return false;
      if (selectedCategory !== 'All' && svc.category !== selectedCategory) return false;
      if (q) {
        return (
          svc.name.toLowerCase().includes(q) ||
          svc.description.toLowerCase().includes(q) ||
          svc.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [services, selectedCategory, searchTerm]);

  const spotlight = filtered[0] ?? services[0];

  return (
    <div className="bg-[#F8F4EE] min-h-screen">
      {/* Editorial Header */}
      <section className="bg-white border-b border-[#E8DCD0] py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
          <p className="text-xs uppercase tracking-[0.18em] text-[#70243C] font-medium">
            Service Menu
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <h1 className="lg:col-span-7 font-display text-4xl sm:text-6xl text-[#211B1B] leading-[1.05] text-balance">
              Bespoke Cut, Dimensional Color &amp; Botanical Rituals.
            </h1>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#6E645E] leading-relaxed">
              Every service includes an unhurried diagnostic consultation, bespoke botanical wash,
              and tailored dry detailing.
            </p>
          </div>
        </div>
      </section>

      {/* Asymmetrical Spotlight */}
      {spotlight && (
        <section className="py-16 border-b border-[#E8DCD0] bg-[#F8F4EE]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 aspect-[16/10] overflow-hidden border border-[#E8DCD0] bg-[#E8DCD0]">
              <StudioMedia
                imageKey={spotlight.imageKey}
                alt={spotlight.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs uppercase tracking-[0.14em] text-[#70243C] font-medium">
                Featured Ritual · {spotlight.category}
              </p>
              <h2 className="font-display text-4xl text-[#211B1B]">{spotlight.name}</h2>
              <p className="text-sm sm:text-base text-[#6E645E] leading-relaxed">
                {spotlight.description}
              </p>
              <p className="font-mono text-sm tabular-nums text-[#211B1B]">
                {formatDuration(spotlight.durationMinutes)} · Starting at{' '}
                {formatPriceCents(spotlight.priceCents)}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onBookService(spotlight.id)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors"
                >
                  Book This Service
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectServiceDetails(spotlight)}
                  className="px-5 py-3 border border-[#E8DCD0] bg-white text-xs font-medium text-[#211B1B] hover:border-[#211B1B] transition-colors"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Filter & Service Grid */}
      <section className="py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E8DCD0]">
            <div
              role="tablist"
              aria-label="Filter studio services"
              className="flex flex-wrap gap-1.5 p-1 bg-white border border-[#E8DCD0]"
            >
              {(['All', ...SERVICE_CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#70243C] text-[#F8F4EE]'
                        : 'text-[#6E645E] hover:text-[#211B1B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#786E68] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search cuts, gloss, rituals…"
                aria-label="Search studio services"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E8DCD0] text-sm text-[#211B1B] focus:outline-none focus:border-[#70243C]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E8DCD0] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[#211B1B]">
                No matching services found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchTerm('');
                }}
                className="px-4 py-2 bg-[#70243C] text-[#F8F4EE] text-xs font-medium"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((svc, idx) => (
                <motion.article
                  key={svc.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="group bg-white border border-[#E8DCD0] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden border-b border-[#E8DCD0] bg-[#E8DCD0]">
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
                          Starting {formatPriceCents(svc.priceCents)}
                        </span>
                      </p>
                      <h3 className="font-display text-2xl text-[#211B1B]">{svc.name}</h3>
                      <p className="text-sm text-[#6E645E] leading-relaxed">{svc.description}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onBookService(svc.id)}
                      className="flex-1 py-2.5 px-4 bg-[#70243C] text-[#F8F4EE] text-xs font-medium hover:bg-[#571B2E] transition-colors"
                    >
                      Book Service
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectServiceDetails(svc)}
                      className="py-2.5 px-4 border border-[#E8DCD0] text-xs font-medium text-[#211B1B] hover:border-[#211B1B] transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
