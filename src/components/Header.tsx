import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import { SERVICE_CATEGORIES } from '../lib/validation';
import type { ServiceCategory } from '../types/studio';

export type StudioView =
  | 'home'
  | 'services'
  | 'stylists'
  | 'gallery'
  | 'booking'
  | 'portal'
  | 'admin';

interface HeaderProps {
  currentView: StudioView;
  onNavigate: (view: StudioView, opts?: { category?: ServiceCategory; sectionId?: string }) => void;
  onBookClick: () => void;
  user: User | null;
  isAdmin: boolean;
}

export function Header({
  currentView,
  onNavigate,
  onBookClick,
  user,
  isAdmin,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleNav = (
    view: StudioView,
    opts?: { category?: ServiceCategory; sectionId?: string }
  ) => {
    setServicesMenuOpen(false);
    setMobileMenuOpen(false);
    onNavigate(view, opts);
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Editorial Announcement Bar (<= 36px) */}
      <AnimatePresence initial={false}>
        {showAnnouncement && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-[#211B1B] text-[#F8F4EE] border-b border-[#3A3030]"
          >
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4 text-xs">
              <span className="hidden sm:inline text-[#C39A70] tracking-[0.12em] uppercase shrink-0">
                Pacific Heights
              </span>
              <p className="truncate text-center flex-1 text-[#F8F4EE]/90">
                Complimentary botanical scalp diagnostic with every first color reservation.
              </p>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="p-1 text-[#C39A70] hover:text-[#F8F4EE] transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Sticky Navigation */}
      <header
        className={`transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[#F8F4EE]/95 backdrop-blur-md border-[#E8DCD0] shadow-[0_8px_24px_-16px_rgba(33,27,27,0.18)] py-3'
            : 'bg-[#F8F4EE]/95 backdrop-blur-sm border-[#E8DCD0] py-4'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Logo */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl sm:text-2xl font-semibold tracking-[0.06em] uppercase text-[#211B1B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#70243C]"
          >
            LUXE HAIR STUDIO
          </button>

          {/* Desktop Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm text-[#211B1B]/80"
          >
            {/* Services Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={servicesMenuOpen}
                onClick={() => setServicesMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  currentView === 'services'
                    ? 'text-[#70243C] font-medium'
                    : 'hover:text-[#211B1B]'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    servicesMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {servicesMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full mt-3 w-64 bg-white border border-[#E8DCD0] shadow-[0_18px_40px_-16px_rgba(33,27,27,0.18)] py-2 z-50"
                  >
                    <button
                      type="button"
                      onClick={() => handleNav('services')}
                      className="w-full text-left px-4 py-2.5 text-xs uppercase tracking-[0.1em] font-medium text-[#70243C] hover:bg-[#F8F4EE] transition-colors border-b border-[#E8DCD0]"
                    >
                      View Full Service Menu
                    </button>
                    {SERVICE_CATEGORIES.map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => handleNav('services', { category })}
                        className="w-full text-left px-4 py-2.5 text-sm text-[#211B1B] hover:bg-[#F8F4EE] hover:text-[#70243C] transition-colors"
                      >
                        {category}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => handleNav('stylists')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'stylists'
                  ? 'text-[#70243C] font-medium'
                  : 'hover:text-[#211B1B]'
              }`}
            >
              Our Stylists
            </button>

            <button
              type="button"
              onClick={() => handleNav('gallery')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'gallery'
                  ? 'text-[#70243C] font-medium'
                  : 'hover:text-[#211B1B]'
              }`}
            >
              Gallery
            </button>

            <button
              type="button"
              onClick={() => handleNav('home', { sectionId: 'about-studio' })}
              className="py-1 hover:text-[#211B1B] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </button>

            <button
              type="button"
              onClick={() => handleNav('home', { sectionId: 'studio-contact' })}
              className="py-1 hover:text-[#211B1B] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </button>
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(isAdmin && currentView !== 'admin' ? 'portal' : 'portal')}
              className={`hidden sm:inline-block text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'portal' || currentView === 'admin'
                  ? 'text-[#70243C] underline underline-offset-4'
                  : 'text-[#211B1B]/80 hover:text-[#211B1B]'
              }`}
            >
              {user ? 'Client Portal' : 'Sign In'}
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`hidden sm:inline-block text-xs font-medium px-3 py-1.5 border transition-colors whitespace-nowrap shrink-0 ${
                  currentView === 'admin'
                    ? 'border-[#70243C] text-[#70243C] bg-white'
                    : 'border-[#E8DCD0] text-[#211B1B] bg-white/70 hover:border-[#70243C]'
                }`}
              >
                Studio Admin
              </button>
            )}

            <button
              type="button"
              onClick={onBookClick}
              className="px-4 sm:px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs sm:text-sm font-medium hover:bg-[#571B2E] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70243C]"
            >
              Book Appointment
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 border border-[#E8DCD0] bg-white text-[#211B1B] shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden border-t border-[#E8DCD0] bg-[#F8F4EE] overflow-hidden"
            >
              <div className="px-4 py-5 space-y-4">
                <div className="grid grid-cols-1 gap-1">
                  <button
                    type="button"
                    onClick={() => handleNav('services')}
                    className="text-left py-2.5 text-sm font-medium text-[#211B1B] border-b border-[#E8DCD0]/70"
                  >
                    Services Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('stylists')}
                    className="text-left py-2.5 text-sm font-medium text-[#211B1B] border-b border-[#E8DCD0]/70"
                  >
                    Our Stylists
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('gallery')}
                    className="text-left py-2.5 text-sm font-medium text-[#211B1B] border-b border-[#E8DCD0]/70"
                  >
                    Transformation Gallery
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('home', { sectionId: 'about-studio' })}
                    className="text-left py-2.5 text-sm font-medium text-[#211B1B] border-b border-[#E8DCD0]/70"
                  >
                    About Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('home', { sectionId: 'studio-contact' })}
                    className="text-left py-2.5 text-sm font-medium text-[#211B1B] border-b border-[#E8DCD0]/70"
                  >
                    Contact &amp; Hours
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('portal')}
                    className="text-left py-2.5 text-sm font-medium text-[#70243C] border-b border-[#E8DCD0]/70"
                  >
                    {user ? 'Client Portal' : 'Client Sign In'}
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleNav('admin')}
                      className="text-left py-2.5 text-sm font-medium text-[#70243C]"
                    >
                      Studio Admin Console
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
