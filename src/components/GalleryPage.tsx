import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { STUDIO_GALLERY, type GalleryLook } from '../data/studioCatalog';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { StudioMedia } from './StudioMedia';

interface GalleryPageProps {
  galleryItems?: GalleryLook[];
  onBookClick: () => void;
}

const GALLERY_CATEGORIES = [
  'All',
  'Balayage & Color',
  'Precision Cuts',
  'Bridal & Editorial',
  'The Studio',
] as const;

export function GalleryPage({ galleryItems = STUDIO_GALLERY, onBookClick }: GalleryPageProps) {
  const [filter, setFilter] = useState<(typeof GALLERY_CATEGORIES)[number]>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visible =
    filter === 'All' ? galleryItems : galleryItems.filter((item) => item.category === filter);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, visible.length]);

  const activeLook = lightboxIdx !== null ? visible[lightboxIdx] : null;

  return (
    <div className="bg-[#F8F4EE] min-h-screen">
      <section className="bg-white border-b border-[#E8DCD0] py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#70243C] font-medium">
            Visual Archive
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <h1 className="lg:col-span-7 font-display text-4xl sm:text-6xl text-[#211B1B] leading-[1.05] text-balance">
              Transformations, Editorial Silhouettes &amp; Sanctuary.
            </h1>
            <p className="lg:col-span-5 text-sm sm:text-base text-[#6E645E] leading-relaxed">
              Explore our curated archive of dimensional color, precision silhouettes, and studio
              spaces. Click any image to open fullscreen inspection.
            </p>
          </div>
        </div>
      </section>

      {/* Before / After Showcase */}
      <section className="py-16 border-b border-[#E8DCD0] bg-[#F8F4EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <BeforeAfterSlider />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[#70243C] font-medium">
              Interactive Comparison
            </p>
            <h2 className="font-display text-4xl text-[#211B1B]">
              Corrective Balayage &amp; Cuticles Restored
            </h2>
            <p className="text-sm text-[#6E645E] leading-relaxed">
              Slide across to examine how corrective toning neutralized brassiness while preserving
              natural depth at the root.
            </p>
            <button
              type="button"
              onClick={onBookClick}
              className="px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors"
            >
              Book a Color Session
            </button>
          </div>
        </div>
      </section>

      {/* Masonry Filter & Grid */}
      <section className="py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div
            role="tablist"
            aria-label="Gallery categories"
            className="inline-flex flex-wrap gap-1.5 p-1 bg-white border border-[#E8DCD0]"
          >
            {GALLERY_CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(cat);
                    setLightboxIdx(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active ? 'bg-[#70243C] text-[#F8F4EE]' : 'text-[#6E645E] hover:text-[#211B1B]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {visible.map((look, idx) => (
              <motion.button
                key={look.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35 }}
                onClick={() => setLightboxIdx(idx)}
                className="group relative block w-full break-inside-avoid bg-white border border-[#E8DCD0] overflow-hidden text-left"
              >
                <div
                  className={
                    look.aspect === 'portrait' ? 'aspect-[3/4] overflow-hidden' : 'aspect-[4/3] overflow-hidden'
                  }
                >
                  <StudioMedia
                    imageKey={look.imageKey}
                    alt={look.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#70243C]">
                      {look.category} · {look.stylistName}
                    </p>
                    <p className="font-display text-xl text-[#211B1B] mt-0.5">{look.title}</p>
                  </div>
                  <Maximize2 className="w-4 h-4 text-[#6E645E] group-hover:text-[#70243C] shrink-0" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox */}
      {activeLook && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#211B1B]/95 flex flex-col justify-between p-4 sm:p-8"
          onClick={() => setLightboxIdx(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeLook.title}
        >
          <div
            className="flex items-center justify-between text-[#F8F4EE]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs">
              <span className="uppercase tracking-[0.14em] text-[#C39A70]">
                {activeLook.category}
              </span>
              <span className="mx-2 opacity-40">·</span>
              <span className="font-mono tabular-nums">
                {lightboxIdx + 1} / {visible.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="p-2.5 border border-[#F8F4EE]/25 text-[#F8F4EE] hover:border-[#C39A70]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center gap-4 my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Previous gallery image"
              onClick={() => setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)}
              className="p-3 border border-[#F8F4EE]/25 text-[#F8F4EE] hover:border-[#C39A70] shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="max-w-4xl max-h-[70vh] w-full h-full flex items-center justify-center overflow-hidden">
              <StudioMedia
                imageKey={activeLook.imageKey}
                alt={activeLook.title}
                className="max-h-[70vh] w-auto object-contain border border-[#F8F4EE]/15"
              />
            </div>

            <button
              type="button"
              aria-label="Next gallery image"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
              className="p-3 border border-[#F8F4EE]/25 text-[#F8F4EE] hover:border-[#C39A70] shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div
            className="text-center text-[#F8F4EE] space-y-1"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-display text-2xl">{activeLook.title}</p>
            <p className="text-xs text-[#F8F4EE]/75">
              {activeLook.caption} — Stylist: {activeLook.stylistName}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
