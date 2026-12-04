import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Image as ImageIcon,
  LayoutDashboard,
  Plus,
  Scissors,
  Search,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { STUDIO_GALLERY, type GalleryLook } from '../data/studioCatalog';
import {
  SERVICE_CATEGORIES,
  STUDIO_LIMITS,
  formatDuration,
  formatPriceCents,
} from '../lib/validation';
import {
  adminUpdateAppointmentStatus,
  saveServiceAdmin,
  saveStylistAdmin,
  seedStudioCatalog,
  subscribeToAllAppointmentsAdmin,
  toggleServiceActiveAdmin,
  toggleStylistActiveAdmin,
} from '../services/firestoreService';
import type {
  AppointmentRecord,
  AppointmentStatus,
  ServiceCategory,
  StudioService,
  StudioStylist,
} from '../types/studio';
import { StudioMedia } from './StudioMedia';

interface AdminDashboardPageProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  services: StudioService[];
  stylists: StudioStylist[];
  catalogSyncedInDb: boolean;
  onCatalogSynced: () => Promise<void>;
  onSignIn: () => Promise<void>;
}

type AdminSection = 'overview' | 'bookings' | 'services' | 'staff' | 'gallery';

export function AdminDashboardPage({
  authReady,
  user,
  isAdmin,
  services,
  stylists,
  catalogSyncedInDb,
  onCatalogSynced,
  onSignIn,
}: AdminDashboardPageProps) {
  const [section, setSection] = useState<AdminSection>('overview');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>('all');
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  // Add Service state
  const [showNewSvc, setShowNewSvc] = useState(false);
  const [svcName, setSvcName] = useState('');
  const [svcCategory, setSvcCategory] = useState<ServiceCategory>('Cut & Styling');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcDuration, setSvcDuration] = useState(60);
  const [svcPriceDollars, setSvcPriceDollars] = useState(150);

  // Add Stylist state
  const [showNewSty, setShowNewSty] = useState(false);
  const [styName, setStyName] = useState('');
  const [styRole, setStyRole] = useState('Senior Stylist');
  const [styBio, setStyBio] = useState('');
  const [styYears, setStyYears] = useState(6);
  const [stySpecialties, setStySpecialties] = useState('Precision Cuts, Glossing');

  // Gallery management state (in-memory studio showcase list)
  const [galleryItems, setGalleryItems] = useState<GalleryLook[]>(STUDIO_GALLERY);
  const [newLookTitle, setNewLookTitle] = useState('');
  const [newLookCat, setNewLookCat] = useState<GalleryLook['category']>('Balayage & Color');

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid || !isAdmin) return;
    const unsub = subscribeToAllAppointmentsAdmin(
      (items) => setAppointments(items),
      (err) => setAdminError(err.message)
    );
    return unsub;
  }, [authReady, uid, isAdmin]);

  const metrics = useMemo(() => {
    const activeAppts = appointments.filter((a) => a.status !== 'cancelled');
    const revenueCents = activeAppts.reduce((sum, a) => sum + a.priceCents, 0);
    const confirmedCount = appointments.filter((a) => a.status === 'confirmed').length;
    const completedCount = appointments.filter((a) => a.status === 'completed').length;
    const uniqueGuests = new Set(appointments.map((a) => a.clientId)).size;
    return { revenueCents, confirmedCount, completedCount, uniqueGuests };
  }, [appointments]);

  // Revenue by stylist breakdown for clean visual bar chart
  const stylistRevenue = useMemo(() => {
    const map = new Map<string, number>();
    for (const appt of appointments) {
      if (appt.status === 'cancelled') continue;
      map.set(appt.stylistName, (map.get(appt.stylistName) || 0) + appt.priceCents);
    }
    const entries = Array.from(map.entries());
    const max = Math.max(1, ...entries.map(([, val]) => val));
    return entries.map(([name, cents]) => ({
      name,
      cents,
      pct: Math.round((cents / max) * 100),
    }));
  }, [appointments]);

  const calendarDates = useMemo(() => {
    const counts = new Map<string, number>();
    for (const appt of appointments) {
      counts.set(appt.appointmentDate, (counts.get(appt.appointmentDate) || 0) + 1);
    }
    return Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((appt) => {
      if (statusFilter !== 'all' && appt.status !== statusFilter) return false;
      if (selectedCalendarDate !== 'all' && appt.appointmentDate !== selectedCalendarDate) {
        return false;
      }
      if (q) {
        return (
          appt.clientName.toLowerCase().includes(q) ||
          appt.serviceName.toLowerCase().includes(q) ||
          appt.stylistName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [appointments, statusFilter, selectedCalendarDate, searchQuery]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize));
  const pagedAppointments = filteredAppointments.slice((page - 1) * pageSize, page * pageSize);

  const handleSeedCatalog = async () => {
    setAdminError(null);
    setAdminNotice(null);
    setSeeding(true);
    try {
      const { addedCount } = await seedStudioCatalog();
      await onCatalogSynced();
      setAdminNotice(
        addedCount > 0
          ? `Published ${addedCount} catalog entries to Firestore.`
          : 'Studio catalog is already synchronized.'
      );
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to sync catalog.');
    } finally {
      setSeeding(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: AppointmentStatus) => {
    setAdminError(null);
    setBusyId(id);
    try {
      await adminUpdateAppointmentStatus(id, status);
      setAdminNotice(`Reservation updated to ${status}.`);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to update reservation.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    if (svcName.trim().length < 2 || svcDesc.trim().length < 10) {
      setAdminError('Service name and 10+ character description are required.');
      return;
    }
    setBusyId('new_svc');
    try {
      const id = `svc_${svcName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .slice(0, 28)}_${Date.now().toString(36).slice(-4)}`;
      await saveServiceAdmin(
        {
          id,
          name: svcName.trim(),
          category: svcCategory,
          description: svcDesc.trim(),
          durationMinutes: Number(svcDuration),
          priceCents: Math.round(Number(svcPriceDollars) * 100),
          featured: false,
          active: true,
          imageKey:
            svcCategory === 'Color & Balayage'
              ? 'svc_balayage'
              : svcCategory === 'Botanical Treatments'
                ? 'svc_botanical'
                : 'svc_cut',
        },
        true
      );
      await onCatalogSynced();
      setSvcName('');
      setSvcDesc('');
      setShowNewSvc(false);
      setAdminNotice('New service saved to Firestore.');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Failed to create service.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateStylist = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    if (styName.trim().length < 2 || styBio.trim().length < 10) {
      setAdminError('Stylist name and 10+ character biography are required.');
      return;
    }
    setBusyId('new_sty');
    try {
      const id = `sty_${styName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .slice(0, 28)}_${Date.now().toString(36).slice(-4)}`;
      await saveStylistAdmin(
        {
          id,
          name: styName.trim(),
          roleTitle: styRole.trim(),
          bio: styBio.trim(),
          specialties: stySpecialties
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          yearsExperience: Number(styYears),
          active: true,
          imageKey: 'sty_elena',
        },
        true
      );
      await onCatalogSynced();
      setStyName('');
      setStyBio('');
      setShowNewSty(false);
      setAdminNotice('Stylist profile added to Firestore.');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Failed to create stylist.');
    } finally {
      setBusyId(null);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-[#F8F4EE] min-h-screen py-16 px-6 max-w-[1280px] mx-auto text-sm text-[#6E645E]">
        Verifying administrator credentials…
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="bg-[#F8F4EE] min-h-screen py-16 px-4 sm:px-6">
        <div className="max-w-lg mx-auto bg-white border border-[#E8DCD0] p-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium">
            Studio Admin Console
          </p>
          <h1 className="font-display text-3xl text-[#211B1B]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#6E645E] leading-relaxed">
            Sign in with an authorized studio administrator Google account to manage appointments,
            services, staff, and studio analytics.
          </p>
          {!user && (
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em]"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    );
  }

  const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings & Calendar', icon: Calendar },
    { id: 'services', label: 'Service Menu', icon: Scissors },
    { id: 'staff', label: 'Staff Roster', icon: Users },
    { id: 'gallery', label: 'Gallery Archive', icon: ImageIcon },
  ];

  return (
    <div className="bg-[#F8F4EE] min-h-screen">
      <div className="max-w-[1360px] mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-140px)]">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 bg-[#211B1B] text-[#F8F4EE] p-5 lg:p-6 shrink-0 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#C39A70]">
                Atelier Desk
              </p>
              <p className="font-display text-2xl text-[#F8F4EE] mt-0.5">Studio Admin</p>
            </div>

            <nav aria-label="Admin sections" className="flex lg:flex-col gap-1.5 overflow-x-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                      active
                        ? 'bg-[#70243C] text-[#F8F4EE]'
                        : 'text-[#F8F4EE]/75 hover:text-[#F8F4EE] hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:block pt-4 border-t border-white/10 text-xs text-[#F8F4EE]/60">
            <p className="truncate">{user.email}</p>
            <p className="text-[#C39A70] mt-0.5">Verified Administrator</p>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 p-4 sm:p-8 space-y-6 min-w-0">
          {/* Compact Top Bar */}
          <div className="bg-white border border-[#E8DCD0] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-[#6E645E]">
              <span>Studio Admin</span>
              <span className="mx-2">/</span>
              <span className="text-[#211B1B] font-medium capitalize">{section}</span>
            </div>

            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedCatalog}
              className="px-4 py-2 bg-[#70243C] text-[#F8F4EE] text-xs font-medium hover:bg-[#571B2E] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              {seeding
                ? 'Syncing Catalog…'
                : catalogSyncedInDb
                  ? 'Sync Default Catalog'
                  : 'Publish Studio Catalog to Firestore'}
            </button>
          </div>

          {adminError && (
            <div
              role="alert"
              className="p-4 bg-[#FDF4F3] border border-[#DFB6B2] text-xs text-[#7D241E]"
            >
              {adminError}
            </div>
          )}

          {adminNotice && (
            <div
              role="status"
              className="p-4 bg-white border border-[#C9DEC9] text-xs text-[#2E5A36]"
            >
              {adminNotice}
            </div>
          )}

          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="bg-white border border-[#E8DCD0] p-5">
                  <p className="text-xs uppercase tracking-[0.1em] text-[#6E645E]">
                    Booked Revenue
                  </p>
                  <p className="font-display text-4xl text-[#211B1B] tabular-nums mt-2">
                    {formatPriceCents(metrics.revenueCents)}
                  </p>
                </div>
                <div className="bg-white border border-[#E8DCD0] p-5">
                  <p className="text-xs uppercase tracking-[0.1em] text-[#6E645E]">
                    Confirmed Chairs
                  </p>
                  <p className="font-display text-4xl text-[#70243C] tabular-nums mt-2">
                    {metrics.confirmedCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E8DCD0] p-5">
                  <p className="text-xs uppercase tracking-[0.1em] text-[#6E645E]">
                    Completed Sessions
                  </p>
                  <p className="font-display text-4xl text-[#211B1B] tabular-nums mt-2">
                    {metrics.completedCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E8DCD0] p-5">
                  <p className="text-xs uppercase tracking-[0.1em] text-[#6E645E]">
                    Unique Guests
                  </p>
                  <p className="font-display text-4xl text-[#211B1B] tabular-nums mt-2">
                    {metrics.uniqueGuests}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Revenue by Stylist Chart */}
                <div className="lg:col-span-7 bg-white border border-[#E8DCD0] p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl text-[#211B1B]">
                      Revenue by Master Stylist
                    </h2>
                    <BarChart3 className="w-4 h-4 text-[#70243C]" />
                  </div>
                  {stylistRevenue.length === 0 ? (
                    <p className="text-sm text-[#6E645E] py-6">
                      Revenue bars will populate automatically once reservations are created.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {stylistRevenue.map((row) => (
                        <div key={row.name} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#211B1B]">{row.name}</span>
                            <span className="font-mono tabular-nums text-[#6E645E]">
                              {formatPriceCents(row.cents)}
                            </span>
                          </div>
                          <div className="h-2.5 bg-[#F8F4EE] border border-[#E8DCD0]">
                            <div
                              className="h-full bg-[#70243C]"
                              style={{ width: `${row.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Guest Activity */}
                <div className="lg:col-span-5 bg-white border border-[#E8DCD0] p-6 space-y-4">
                  <h2 className="font-display text-2xl text-[#211B1B]">Recent Client Activity</h2>
                  {appointments.length === 0 ? (
                    <p className="text-sm text-[#6E645E]">No recent booking activity yet.</p>
                  ) : (
                    <div className="divide-y divide-[#E8DCD0]">
                      {appointments.slice(0, 5).map((appt) => (
                        <div key={appt.id} className="py-3 text-xs space-y-0.5">
                          <div className="flex justify-between">
                            <span className="font-medium text-[#211B1B]">{appt.clientName}</span>
                            <span className="font-mono text-[#70243C] uppercase">
                              {appt.status}
                            </span>
                          </div>
                          <p className="text-[#6E645E]">
                            {appt.serviceName} · {appt.appointmentDate}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* BOOKINGS & CALENDAR */}
          {section === 'bookings' && (
            <div className="space-y-6">
              {/* Mini Schedule Date Strip */}
              <div className="bg-white border border-[#E8DCD0] p-5 space-y-3">
                <p className="text-xs uppercase tracking-[0.1em] text-[#6E645E]">
                  Filter by Scheduled Date
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCalendarDate('all');
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 border text-xs ${
                      selectedCalendarDate === 'all'
                        ? 'bg-[#70243C] border-[#70243C] text-white'
                        : 'border-[#E8DCD0] text-[#211B1B]'
                    }`}
                  >
                    All Dates ({appointments.length})
                  </button>
                  {calendarDates.map(([dateStr, count]) => (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => {
                        setSelectedCalendarDate(dateStr);
                        setPage(1);
                      }}
                      className={`px-3 py-1.5 border text-xs font-mono tabular-nums ${
                        selectedCalendarDate === dateStr
                          ? 'bg-[#70243C] border-[#70243C] text-white'
                          : 'border-[#E8DCD0] text-[#211B1B]'
                      }`}
                    >
                      {dateStr} ({count})
                    </button>
                  ))}
                </div>
              </div>

              {/* Bookings Ledger Table */}
              <div className="bg-white border border-[#E8DCD0] p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5 p-1 bg-[#F8F4EE] border border-[#E8DCD0]">
                    {(['all', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setStatusFilter(st);
                          setPage(1);
                        }}
                        className={`px-3 py-1.5 text-xs capitalize font-medium ${
                          statusFilter === st ? 'bg-[#70243C] text-white' : 'text-[#6E645E]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full md:w-64">
                    <Search className="w-3.5 h-3.5 text-[#786E68] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Search guest or stylist…"
                      className="w-full pl-9 pr-3 py-2 bg-[#F8F4EE] border border-[#E8DCD0] text-xs"
                    />
                  </div>
                </div>

                {pagedAppointments.length === 0 ? (
                  <p className="text-sm text-[#6E645E] py-6">
                    No reservations match the current filters.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E8DCD0] text-xs uppercase tracking-[0.08em] text-[#6E645E]">
                          <th className="py-3 pr-4 font-medium">Schedule</th>
                          <th className="py-3 pr-4 font-medium">Guest</th>
                          <th className="py-3 pr-4 font-medium">Service</th>
                          <th className="py-3 pr-4 font-medium">Stylist</th>
                          <th className="py-3 pr-4 font-medium text-right">Amount</th>
                          <th className="py-3 pr-4 font-medium">Status</th>
                          <th className="py-3 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8DCD0]">
                        {pagedAppointments.map((appt) => (
                          <tr key={appt.id} className="hover:bg-[#F8F4EE]/50">
                            <td className="py-3 pr-4 font-mono text-xs tabular-nums whitespace-nowrap">
                              {appt.appointmentDate} · {appt.timeSlot}
                            </td>
                            <td className="py-3 pr-4 font-medium text-[#211B1B]">
                              {appt.clientName}
                            </td>
                            <td className="py-3 pr-4 text-[#6E645E]">{appt.serviceName}</td>
                            <td className="py-3 pr-4 text-[#6E645E]">{appt.stylistName}</td>
                            <td className="py-3 pr-4 text-right font-mono tabular-nums">
                              {formatPriceCents(appt.priceCents)}
                            </td>
                            <td className="py-3 pr-4 text-xs uppercase font-medium">
                              <span
                                className={
                                  appt.status === 'confirmed'
                                    ? 'text-[#2E5A36]'
                                    : appt.status === 'cancelled'
                                      ? 'text-[#7D241E]'
                                      : 'text-[#6E645E]'
                                }
                              >
                                {appt.status}
                              </span>
                            </td>
                            <td className="py-3 whitespace-nowrap">
                              <div className="flex gap-2">
                                {appt.status !== 'completed' && (
                                  <button
                                    type="button"
                                    disabled={busyId === appt.id}
                                    onClick={() => handleStatusUpdate(appt.id, 'completed')}
                                    className="px-2.5 py-1 border border-[#E8DCD0] text-xs hover:border-[#211B1B]"
                                  >
                                    Complete
                                  </button>
                                )}
                                {appt.status !== 'cancelled' && (
                                  <button
                                    type="button"
                                    disabled={busyId === appt.id}
                                    onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                                    className="px-2.5 py-1 border border-[#DFB6B2] text-xs text-[#7D241E]"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 text-xs text-[#6E645E]">
                    <span>
                      Page {page} of {totalPages}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-3 py-1 border border-[#E8DCD0] disabled:opacity-40"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={page === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-3 py-1 border border-[#E8DCD0] disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SERVICE MANAGEMENT */}
          {section === 'services' && (
            <div className="bg-white border border-[#E8DCD0] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl text-[#211B1B]">
                  Studio Service Menu ({services.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewSvc((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#70243C] text-[#F8F4EE] text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showNewSvc ? 'Close Form' : 'Add Service'}
                </button>
              </div>

              {showNewSvc && (
                <form
                  onSubmit={handleCreateService}
                  className="p-5 bg-[#F8F4EE] border border-[#E8DCD0] space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6E645E] mb-1">Service Name</label>
                      <input
                        type="text"
                        required
                        maxLength={STUDIO_LIMITS.NAME_MAX}
                        value={svcName}
                        onChange={(e) => setSvcName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6E645E] mb-1">Category</label>
                      <select
                        value={svcCategory}
                        onChange={(e) => setSvcCategory(e.target.value as ServiceCategory)}
                        className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                      >
                        {SERVICE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-[#6E645E] mb-1">Minutes</label>
                        <input
                          type="number"
                          min={15}
                          max={360}
                          value={svcDuration}
                          onChange={(e) => setSvcDuration(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6E645E] mb-1">Price ($)</label>
                        <input
                          type="number"
                          min={10}
                          max={2500}
                          value={svcPriceDollars}
                          onChange={(e) => setSvcPriceDollars(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E645E] mb-1">Description</label>
                    <input
                      type="text"
                      required
                      maxLength={STUDIO_LIMITS.DESCRIPTION_MAX}
                      value={svcDesc}
                      onChange={(e) => setSvcDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busyId === 'new_svc'}
                    className="px-5 py-2 bg-[#70243C] text-white text-xs font-medium"
                  >
                    {busyId === 'new_svc' ? 'Saving…' : 'Save Service to Firestore'}
                  </button>
                </form>
              )}

              <div className="divide-y divide-[#E8DCD0]">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-sm text-[#211B1B]">{svc.name}</p>
                      <p className="text-xs text-[#6E645E] tabular-nums">
                        {svc.category} · {formatDuration(svc.durationMinutes)} ·{' '}
                        {formatPriceCents(svc.priceCents)} · {svc.active ? 'Active' : 'Paused'}
                      </p>
                    </div>
                    {catalogSyncedInDb && (
                      <button
                        type="button"
                        onClick={async () => {
                          await toggleServiceActiveAdmin(svc.id, !svc.active);
                          await onCatalogSynced();
                        }}
                        className="px-3 py-1.5 border border-[#E8DCD0] text-xs hover:border-[#211B1B] self-start sm:self-auto"
                      >
                        {svc.active ? 'Pause' : 'Activate'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAFF MANAGEMENT */}
          {section === 'staff' && (
            <div className="bg-white border border-[#E8DCD0] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-2xl text-[#211B1B]">
                  Staff Roster ({stylists.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewSty((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#70243C] text-[#F8F4EE] text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showNewSty ? 'Close Form' : 'Add Stylist'}
                </button>
              </div>

              {showNewSty && (
                <form
                  onSubmit={handleCreateStylist}
                  className="p-5 bg-[#F8F4EE] border border-[#E8DCD0] space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-[#6E645E] mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        maxLength={STUDIO_LIMITS.NAME_MAX}
                        value={styName}
                        onChange={(e) => setStyName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6E645E] mb-1">Title</label>
                      <input
                        type="text"
                        required
                        maxLength={STUDIO_LIMITS.NAME_MAX}
                        value={styRole}
                        onChange={(e) => setStyRole(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6E645E] mb-1">Years Experience</label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={styYears}
                        onChange={(e) => setStyYears(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E645E] mb-1">
                      Specialties (comma separated)
                    </label>
                    <input
                      type="text"
                      value={stySpecialties}
                      onChange={(e) => setStySpecialties(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E645E] mb-1">Biography</label>
                    <input
                      type="text"
                      required
                      maxLength={STUDIO_LIMITS.DESCRIPTION_MAX}
                      value={styBio}
                      onChange={(e) => setStyBio(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busyId === 'new_sty'}
                    className="px-5 py-2 bg-[#70243C] text-white text-xs font-medium"
                  >
                    {busyId === 'new_sty' ? 'Saving…' : 'Save Stylist to Firestore'}
                  </button>
                </form>
              )}

              <div className="divide-y divide-[#E8DCD0]">
                {stylists.map((sty) => (
                  <div
                    key={sty.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 overflow-hidden bg-[#E8DCD0] shrink-0">
                        <StudioMedia
                          imageKey={sty.imageKey}
                          alt={sty.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-[#211B1B]">{sty.name}</p>
                        <p className="text-xs text-[#6E645E] tabular-nums">
                          {sty.roleTitle} · {sty.yearsExperience} yrs ·{' '}
                          {sty.active ? 'Active' : 'Inactive'}
                        </p>
                      </div>
                    </div>
                    {catalogSyncedInDb && (
                      <button
                        type="button"
                        onClick={async () => {
                          await toggleStylistActiveAdmin(sty.id, !sty.active);
                          await onCatalogSynced();
                        }}
                        className="px-3 py-1.5 border border-[#E8DCD0] text-xs hover:border-[#211B1B] self-start sm:self-auto"
                      >
                        {sty.active ? 'Set Inactive' : 'Activate'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY MANAGEMENT */}
          {section === 'gallery' && (
            <div className="bg-white border border-[#E8DCD0] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl text-[#211B1B]">
                    Gallery Showcase ({galleryItems.length})
                  </h2>
                  <p className="text-xs text-[#6E645E]">
                    Curate editorial look captions and archive order.
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newLookTitle.trim()) return;
                    setGalleryItems((prev) => [
                      {
                        id: `gal_${Date.now()}`,
                        title: newLookTitle.trim(),
                        category: newLookCat,
                        stylistName: 'Elena Vance',
                        imageKey: 'svc_gloss',
                        caption: 'Added via Studio Admin Desk.',
                        aspect: 'landscape',
                      },
                      ...prev,
                    ]);
                    setNewLookTitle('');
                    setAdminNotice('Added look to studio showcase.');
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    type="text"
                    value={newLookTitle}
                    onChange={(e) => setNewLookTitle(e.target.value)}
                    placeholder="New look title…"
                    className="px-3 py-1.5 bg-[#F8F4EE] border border-[#E8DCD0] text-xs"
                  />
                  <select
                    value={newLookCat}
                    onChange={(e) => setNewLookCat(e.target.value as GalleryLook['category'])}
                    className="px-2.5 py-1.5 bg-[#F8F4EE] border border-[#E8DCD0] text-xs"
                  >
                    <option value="Balayage & Color">Balayage &amp; Color</option>
                    <option value="Precision Cuts">Precision Cuts</option>
                    <option value="Bridal & Editorial">Bridal &amp; Editorial</option>
                    <option value="The Studio">The Studio</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-[#70243C] text-white text-xs font-medium"
                  >
                    Add Look
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {galleryItems.map((look) => (
                  <div key={look.id} className="border border-[#E8DCD0] bg-[#F8F4EE]">
                    <div className="aspect-[4/3] overflow-hidden">
                      <StudioMedia
                        imageKey={look.imageKey}
                        alt={look.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 space-y-1">
                      <p className="text-[11px] text-[#70243C]">{look.category}</p>
                      <p className="font-display text-lg text-[#211B1B]">{look.title}</p>
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryItems((prev) => prev.filter((item) => item.id !== look.id))
                        }
                        className="text-[11px] text-[#7D241E] underline pt-1"
                      >
                        Remove from Showcase
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
