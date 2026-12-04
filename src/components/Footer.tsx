import { SERVICE_CATEGORIES } from '../lib/validation';
import type { ServiceCategory } from '../types/studio';
import type { StudioView } from './Header';

interface FooterProps {
  onNavigate: (view: StudioView, opts?: { category?: ServiceCategory; sectionId?: string }) => void;
  onBookClick: () => void;
}

export function Footer({ onNavigate, onBookClick }: FooterProps) {
  return (
    <footer
      id="studio-contact"
      className="bg-[#211B1B] text-[#F8F4EE] border-t border-[#3A3030] pt-16 pb-10"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#3A3030]">
          {/* Column 1: Brand */}
          <div className="lg:col-span-4 space-y-4">
            <p className="font-display text-2xl font-semibold tracking-[0.06em] uppercase text-[#F8F4EE]">
              LUXE HAIR STUDIO
            </p>
            <p className="text-sm text-[#F8F4EE]/75 leading-relaxed max-w-sm">
              An intimate Pacific Heights atelier dedicated to architectural precision cutting,
              ammonia-free dimensional color, and restorative botanical scalp care.
            </p>
            <button
              type="button"
              onClick={onBookClick}
              className="px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium tracking-[0.06em] uppercase hover:bg-[#571B2E] transition-colors"
            >
              Book Appointment
            </button>
          </div>

          {/* Column 2: Services */}
          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs uppercase tracking-[0.14em] text-[#C39A70]">Services</p>
            <ul className="space-y-2.5 text-sm text-[#F8F4EE]/80">
              {SERVICE_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => onNavigate('services', { category })}
                    className="hover:text-[#C39A70] transition-colors text-left"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Studio */}
          <div className="lg:col-span-2 space-y-3">
            <p className="text-xs uppercase tracking-[0.14em] text-[#C39A70]">Studio</p>
            <ul className="space-y-2.5 text-sm text-[#F8F4EE]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('stylists')}
                  className="hover:text-[#C39A70] transition-colors"
                >
                  Our Stylists
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-[#C39A70] transition-colors"
                >
                  Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('portal')}
                  className="hover:text-[#C39A70] transition-colors"
                >
                  Client Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', { sectionId: 'studio-faq' })}
                  className="hover:text-[#C39A70] transition-colors"
                >
                  Policies &amp; FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Hours */}
          <div className="lg:col-span-3 space-y-3 text-sm text-[#F8F4EE]/80">
            <p className="text-xs uppercase tracking-[0.14em] text-[#C39A70]">Visit &amp; Hours</p>
            <p>2418 Fillmore Street, Suite 2B<br />San Francisco, CA 94115</p>
            <p className="font-mono text-xs tabular-nums text-[#F8F4EE]/90">
              (415) 555-0184 · concierge@luxehair.studio
            </p>
            <p className="text-xs text-[#F8F4EE]/70 leading-relaxed">
              Tuesday – Sunday: 9:30 AM – 7:00 PM<br />
              Monday: Closed for Atelier Education
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F8F4EE]/60">
          <span>© {new Date().getFullYear()} Luxe Hair Studio. All rights reserved.</span>
          <span>Pacific Heights · San Francisco</span>
        </div>
      </div>
    </footer>
  );
}
