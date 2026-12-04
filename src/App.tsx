import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { BookingPage } from './components/BookingPage';
import { CustomerPortalPage } from './components/CustomerPortalPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GalleryPage } from './components/GalleryPage';
import { Header, type StudioView } from './components/Header';
import { HomePage } from './components/HomePage';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { ServicesPage } from './components/ServicesPage';
import { StylistsPage } from './components/StylistsPage';
import { DEFAULT_SERVICES, DEFAULT_STYLISTS } from './data/studioCatalog';
import { auth, googleProvider } from './firebase';
import {
  checkIsAdmin,
  ensureClientProfile,
  fetchActiveServices,
  fetchActiveStylists,
  fetchAllServicesAdmin,
  fetchAllStylistsAdmin,
} from './services/firestoreService';
import type {
  ClientProfile,
  ServiceCategory,
  StudioService,
  StudioStylist,
} from './types/studio';

function StudioApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<ClientProfile | null>(null);

  const [dbServices, setDbServices] = useState<StudioService[]>([]);
  const [dbStylists, setDbStylists] = useState<StudioStylist[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);

  const [currentView, setCurrentView] = useState<StudioView>('home');
  const [servicesFilterCategory, setServicesFilterCategory] = useState<ServiceCategory | 'All'>(
    'All'
  );
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>(undefined);
  const [bookingStylistId, setBookingStylistId] = useState<string | undefined>(undefined);
  const [detailService, setDetailService] = useState<StudioService | null>(null);

  const loadCatalog = useCallback(async (adminFlag: boolean) => {
    try {
      const [svcs, stys] = await Promise.all([
        adminFlag ? fetchAllServicesAdmin() : fetchActiveServices(),
        adminFlag ? fetchAllStylistsAdmin() : fetchActiveStylists(),
      ]);
      setDbServices(svcs);
      setDbStylists(stys);
      setCatalogLoaded(true);
    } catch {
      setCatalogLoaded(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const [adminStatus, userProfile] = await Promise.all([
            checkIsAdmin(currentUser),
            ensureClientProfile(currentUser),
          ]);
          setIsAdmin(adminStatus);
          setProfile(userProfile);
          await loadCatalog(adminStatus);
        } catch {
          setIsAdmin(false);
          await loadCatalog(false);
        }
      } else {
        setIsAdmin(false);
        setProfile(null);
        await loadCatalog(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadCatalog]);

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    if (currentView === 'admin') {
      setCurrentView('home');
    }
  };

  const catalogSyncedInDb = catalogLoaded && dbServices.length > 0 && dbStylists.length > 0;
  const servicesList = dbServices.length > 0 ? dbServices : DEFAULT_SERVICES;
  const stylistsList = dbStylists.length > 0 ? dbStylists : DEFAULT_STYLISTS;

  const handleNavigate = (
    view: StudioView,
    opts?: { category?: ServiceCategory; sectionId?: string }
  ) => {
    if (view === 'services') {
      setServicesFilterCategory(opts?.category ?? 'All');
    }
    setCurrentView(view);

    if (opts?.sectionId) {
      setTimeout(() => {
        const el = document.getElementById(opts.sectionId!);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBook = (opts?: { serviceId?: string; stylistId?: string }) => {
    setBookingServiceId(opts?.serviceId);
    setBookingStylistId(opts?.stylistId);
    setCurrentView('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8F4EE] text-[#211B1B] flex flex-col">
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        onBookClick={() => handleBook()}
        user={user}
        isAdmin={isAdmin}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentView === 'home' && (
              <HomePage
                services={servicesList.filter((s) => s.active)}
                stylists={stylistsList.filter((s) => s.active)}
                onNavigate={handleNavigate}
                onBook={handleBook}
                onSelectServiceDetails={setDetailService}
              />
            )}

            {currentView === 'services' && (
              <ServicesPage
                key={servicesFilterCategory}
                services={servicesList}
                initialCategory={servicesFilterCategory}
                onBookService={(serviceId) => handleBook({ serviceId })}
                onSelectServiceDetails={setDetailService}
              />
            )}

            {currentView === 'stylists' && (
              <StylistsPage
                stylists={stylistsList}
                onBookWithStylist={(stylistId) => handleBook({ stylistId })}
              />
            )}

            {currentView === 'gallery' && (
              <GalleryPage onBookClick={() => handleBook()} />
            )}

            {currentView === 'booking' && (
              <BookingPage
                services={servicesList}
                stylists={stylistsList}
                initialServiceId={bookingServiceId}
                initialStylistId={bookingStylistId}
                user={user}
                profile={profile}
                isAdmin={isAdmin}
                catalogSyncedInDb={catalogSyncedInDb}
                onCatalogSynced={() => loadCatalog(isAdmin)}
                onSignIn={handleSignIn}
                onGoToPortal={() => handleNavigate('portal')}
              />
            )}

            {currentView === 'portal' && (
              <CustomerPortalPage
                authReady={authReady}
                user={user}
                profile={profile}
                onSignIn={handleSignIn}
                onSignOut={handleSignOut}
                onProfileUpdated={setProfile}
                onBookNew={() => handleBook()}
              />
            )}

            {currentView === 'admin' && (
              <AdminDashboardPage
                authReady={authReady}
                user={user}
                isAdmin={isAdmin}
                services={servicesList}
                stylists={stylistsList}
                catalogSyncedInDb={catalogSyncedInDb}
                onCatalogSynced={() => loadCatalog(isAdmin)}
                onSignIn={handleSignIn}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={handleNavigate} onBookClick={() => handleBook()} />

      <ServiceDetailModal
        service={detailService}
        onClose={() => setDetailService(null)}
        onBookService={(serviceId) => handleBook({ serviceId })}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <StudioApp />
      </MotionConfig>
    </ErrorBoundary>
  );
}
