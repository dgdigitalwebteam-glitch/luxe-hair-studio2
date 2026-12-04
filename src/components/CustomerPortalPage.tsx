import { useEffect, useMemo, useState } from 'react';
import { Award, Calendar, LogOut, Receipt, UserCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import { STUDIO_TIME_SLOTS, getUpcomingStudioDates } from '../data/studioCatalog';
import {
  STUDIO_LIMITS,
  formatDuration,
  formatPriceCents,
  validateProfileDraft,
} from '../lib/validation';
import {
  cancelAppointment,
  rescheduleAppointment,
  subscribeToMyAppointments,
  updateClientProfile,
} from '../services/firestoreService';
import type { AppointmentRecord, ClientProfile } from '../types/studio';

interface CustomerPortalPageProps {
  authReady: boolean;
  user: User | null;
  profile: ClientProfile | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProfileUpdated: (profile: ClientProfile) => void;
  onBookNew: () => void;
}

type PortalTab = 'overview' | 'history' | 'profile';

export function CustomerPortalPage({
  authReady,
  user,
  profile,
  onSignIn,
  onSignOut,
  onProfileUpdated,
  onBookNew,
}: CustomerPortalPageProps) {
  const [tab, setTab] = useState<PortalTab>('overview');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleNotes, setRescheduleNotes] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [hairNotes, setHairNotes] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);

  const upcomingDates = useMemo(() => getUpcomingStudioDates(14), []);
  const uid = user?.uid ?? null;

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setHairNotes(profile.hairNotes || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!authReady || !uid) {
      setAppointments([]);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeToMyAppointments(
      uid,
      (items) => {
        setAppointments(items);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      }
    );
    return unsub;
  }, [authReady, uid]);

  const upcomingConfirmed = useMemo(
    () => appointments.filter((a) => a.status === 'confirmed'),
    [appointments]
  );

  const nextAppointment = upcomingConfirmed[0] ?? null;

  const loyaltyStats = useMemo(() => {
    const qualified = appointments.filter((a) => a.status !== 'cancelled');
    const totalInvestedCents = qualified.reduce((sum, a) => sum + a.priceCents, 0);
    const points = Math.floor(totalInvestedCents / 100);
    const tier =
      qualified.length >= 4 ? 'Atelier Patron' : qualified.length >= 1 ? 'Studio Member' : 'Welcome Guest';
    return {
      points,
      visits: qualified.length,
      totalInvestedCents,
      tier,
    };
  }, [appointments]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(appointments.length / pageSize));
  const paginatedHistory = appointments.slice(
    (historyPage - 1) * pageSize,
    historyPage * pageSize
  );

  const beginReschedule = (appt: AppointmentRecord) => {
    setConfirmCancelId(null);
    setEditingId(appt.id);
    setRescheduleDate(appt.appointmentDate);
    setRescheduleTime(appt.timeSlot);
    setRescheduleNotes(appt.notes || '');
  };

  const handleSaveReschedule = async (id: string) => {
    setErrorMsg(null);
    setNoticeMsg(null);
    setBusyId(id);
    try {
      await rescheduleAppointment(id, rescheduleDate, rescheduleTime, rescheduleNotes);
      setEditingId(null);
      setNoticeMsg('Appointment schedule updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reschedule.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (id: string) => {
    setErrorMsg(null);
    setNoticeMsg(null);
    setBusyId(id);
    try {
      await cancelAppointment(id);
      setConfirmCancelId(null);
      setNoticeMsg('Appointment cancelled.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to cancel appointment.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);
    setNoticeMsg(null);
    const validationErr = validateProfileDraft({ displayName, phone, hairNotes });
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }
    setSavingProfile(true);
    try {
      await updateClientProfile(user.uid, { displayName, phone, hairNotes });
      onProfileUpdated({
        uid: user.uid,
        displayName: displayName.trim(),
        email: profile?.email || user.email || '',
        phone: phone.trim(),
        hairNotes: hairNotes.trim(),
      });
      setNoticeMsg('Private client profile saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="bg-[#F8F4EE] min-h-screen py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
        {/* Welcome Header */}
        <div className="bg-white border border-[#E8DCD0] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#70243C] font-medium mb-1">
              Client Portal · {loyaltyStats.tier}
            </p>
            <h1 className="font-display text-4xl text-[#211B1B]">
              {user
                ? `Welcome back, ${profile?.displayName || user.displayName || 'Guest'}`
                : 'Your Private Salon Portal'}
            </h1>
          </div>

          {user ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBookNew}
                className="px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E8DCD0] text-xs font-medium text-[#211B1B] hover:border-[#211B1B]"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E]"
            >
              <UserCheck className="w-4 h-4" />
              Sign in with Google
            </button>
          )}
        </div>

        {!authReady ? (
          <div className="bg-white border border-[#E8DCD0] p-10 text-sm text-[#6E645E]">
            Loading your studio account…
          </div>
        ) : !user ? (
          <div className="bg-white border border-[#E8DCD0] p-10 space-y-4 max-w-2xl">
            <h2 className="font-display text-3xl text-[#211B1B]">
              Access Reservations, Formula Notes &amp; Membership
            </h2>
            <p className="text-sm text-[#6E645E] leading-relaxed">
              Sign in with Google to view your upcoming chair reservations, review past receipts,
              track loyalty points, and update your private hair history card.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Portal Navigation Tabs */}
            <div className="inline-flex gap-1 p-1 bg-white border border-[#E8DCD0]">
              {(
                [
                  { id: 'overview', label: 'Overview & Upcoming' },
                  { id: 'history', label: `Booking & Order History (${appointments.length})` },
                  { id: 'profile', label: 'Profile Settings' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-[#70243C] text-[#F8F4EE]'
                      : 'text-[#6E645E] hover:text-[#211B1B]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-4 bg-[#FDF4F3] border border-[#DFB6B2] text-xs text-[#7D241E]"
              >
                {errorMsg}
              </div>
            )}

            {noticeMsg && (
              <div
                role="status"
                className="p-4 bg-white border border-[#C9DEC9] text-xs text-[#2E5A36]"
              >
                {noticeMsg}
              </div>
            )}

            {/* OVERVIEW TAB */}
            {tab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Upcoming Appointment Card */}
                <div className="lg:col-span-8 space-y-6">
                  <div className="bg-white border border-[#E8DCD0] p-6 sm:p-8 space-y-5">
                    <div className="flex items-center justify-between border-b border-[#E8DCD0] pb-4">
                      <h2 className="font-display text-2xl text-[#211B1B]">
                        Upcoming Appointment
                      </h2>
                      <span className="font-mono text-xs text-[#70243C] tabular-nums">
                        {upcomingConfirmed.length} Confirmed
                      </span>
                    </div>

                    {loading ? (
                      <p className="text-sm text-[#6E645E]">Loading appointments…</p>
                    ) : !nextAppointment ? (
                      <div className="py-6 space-y-4">
                        <p className="text-sm text-[#6E645E]">
                          You have no upcoming reservations scheduled.
                        </p>
                        <button
                          type="button"
                          onClick={onBookNew}
                          className="px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em]"
                        >
                          Reserve Your Next Visit
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {upcomingConfirmed.map((appt) => {
                          const isEditing = editingId === appt.id;
                          const isCancelling = confirmCancelId === appt.id;
                          return (
                            <div
                              key={appt.id}
                              className="p-5 bg-[#F8F4EE] border border-[#E8DCD0] space-y-4"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="text-xs font-mono tabular-nums text-[#70243C]">
                                    {appt.appointmentDate} · {appt.timeSlot} ·{' '}
                                    {formatDuration(appt.durationMinutes)}
                                  </p>
                                  <h3 className="font-display text-2xl text-[#211B1B]">
                                    {appt.serviceName}
                                  </h3>
                                  <p className="text-xs text-[#6E645E]">
                                    Stylist: {appt.stylistName} ·{' '}
                                    <span className="tabular-nums font-medium text-[#211B1B]">
                                      {formatPriceCents(appt.priceCents)}
                                    </span>
                                  </p>
                                  {appt.notes && (
                                    <p className="text-xs text-[#6E645E] pt-1">
                                      Notes: {appt.notes}
                                    </p>
                                  )}
                                </div>

                                {!isEditing && (
                                  <div className="flex flex-wrap gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => beginReschedule(appt)}
                                      className="px-4 py-2 bg-white border border-[#E8DCD0] text-xs font-medium text-[#211B1B] hover:border-[#211B1B]"
                                    >
                                      Reschedule
                                    </button>
                                    {!isCancelling ? (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmCancelId(appt.id)}
                                        className="px-4 py-2 border border-[#DFB6B2] text-xs font-medium text-[#7D241E] hover:border-[#7D241E]"
                                      >
                                        Cancel
                                      </button>
                                    ) : (
                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          disabled={busyId === appt.id}
                                          onClick={() => handleCancel(appt.id)}
                                          className="px-3.5 py-2 bg-[#7D241E] text-white text-xs font-medium"
                                        >
                                          Confirm Cancel
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmCancelId(null)}
                                          className="px-3 py-2 border border-[#E8DCD0] bg-white text-xs"
                                        >
                                          Keep
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>

                              {isEditing && (
                                <div className="pt-4 border-t border-[#E8DCD0] space-y-3">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <select
                                      value={rescheduleDate}
                                      onChange={(e) => setRescheduleDate(e.target.value)}
                                      className="px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                                    >
                                      {upcomingDates.map((d) => (
                                        <option key={d.iso} value={d.iso}>
                                          {d.weekday}, {d.label} ({d.iso})
                                        </option>
                                      ))}
                                    </select>
                                    <select
                                      value={rescheduleTime}
                                      onChange={(e) => setRescheduleTime(e.target.value)}
                                      className="px-3 py-2 bg-white border border-[#E8DCD0] text-sm font-mono"
                                    >
                                      {STUDIO_TIME_SLOTS.map((slot) => (
                                        <option key={slot} value={slot}>
                                          {slot}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <input
                                    type="text"
                                    maxLength={STUDIO_LIMITS.NOTES_MAX}
                                    value={rescheduleNotes}
                                    onChange={(e) => setRescheduleNotes(e.target.value)}
                                    placeholder="Updated styling notes"
                                    className="w-full px-3 py-2 bg-white border border-[#E8DCD0] text-sm"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      disabled={busyId === appt.id}
                                      onClick={() => handleSaveReschedule(appt.id)}
                                      className="px-4 py-2 bg-[#70243C] text-white text-xs font-medium"
                                    >
                                      Save Changes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingId(null)}
                                      className="px-4 py-2 border border-[#E8DCD0] bg-white text-xs"
                                    >
                                      Discard
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Loyalty & Membership Column */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-[#70243C] text-[#F8F4EE] p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.14em] text-[#C39A70]">
                        Studio Loyalty
                      </span>
                      <Award className="w-4 h-4 text-[#C39A70]" />
                    </div>
                    <p className="font-display text-4xl tabular-nums">
                      {loyaltyStats.points} pts
                    </p>
                    <p className="text-xs text-[#F8F4EE]/80 leading-relaxed">
                      Tier: <span className="font-medium text-[#F8F4EE]">{loyaltyStats.tier}</span>{' '}
                      · Earned from {loyaltyStats.visits} studio reservation
                      {loyaltyStats.visits === 1 ? '' : 's'}. Redeem 500 pts for a complimentary
                      Botanical Gloss.
                    </p>
                    <div className="h-1.5 bg-[#571B2E] overflow-hidden">
                      <div
                        className="h-full bg-[#C39A70]"
                        style={{ width: `${Math.min(100, (loyaltyStats.points / 500) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white border border-[#E8DCD0] p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#70243C]">
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Membership Summary</span>
                    </div>
                    <p className="text-sm text-[#6E645E]">
                      Total Recorded Studio Investment:{' '}
                      <span className="font-mono font-medium text-[#211B1B] tabular-nums">
                        {formatPriceCents(loyaltyStats.totalInvestedCents)}
                      </span>
                    </p>
                    <p className="text-xs text-[#786E68]">
                      Includes priority weekend scheduling and saved color formula archive.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* BOOKING & ORDER HISTORY TAB */}
            {tab === 'history' && (
              <div className="bg-white border border-[#E8DCD0] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl text-[#211B1B]">
                    Booking &amp; Receipt Ledger
                  </h2>
                  <span className="font-mono text-xs text-[#6E645E] tabular-nums">
                    Page {historyPage} of {totalPages}
                  </span>
                </div>

                {appointments.length === 0 ? (
                  <div className="py-10 text-center space-y-3">
                    <Calendar className="w-5 h-5 text-[#70243C] mx-auto" />
                    <p className="text-sm text-[#6E645E]">No past or current reservations yet.</p>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#E8DCD0] text-xs uppercase tracking-[0.08em] text-[#6E645E]">
                            <th className="py-3 pr-4 font-medium">Reference</th>
                            <th className="py-3 pr-4 font-medium">Date &amp; Time</th>
                            <th className="py-3 pr-4 font-medium">Service</th>
                            <th className="py-3 pr-4 font-medium">Stylist</th>
                            <th className="py-3 pr-4 font-medium text-right">Amount</th>
                            <th className="py-3 pl-4 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8DCD0]">
                          {paginatedHistory.map((appt) => (
                            <tr key={appt.id} className="hover:bg-[#F8F4EE]/60">
                              <td className="py-3.5 pr-4 font-mono text-xs text-[#6E645E]">
                                {appt.id.slice(0, 14)}
                              </td>
                              <td className="py-3.5 pr-4 font-mono text-xs tabular-nums">
                                {appt.appointmentDate} · {appt.timeSlot}
                              </td>
                              <td className="py-3.5 pr-4 font-medium text-[#211B1B]">
                                {appt.serviceName}
                              </td>
                              <td className="py-3.5 pr-4 text-[#6E645E]">{appt.stylistName}</td>
                              <td className="py-3.5 pr-4 text-right font-mono tabular-nums">
                                {formatPriceCents(appt.priceCents)}
                              </td>
                              <td className="py-3.5 pl-4 text-xs uppercase font-medium">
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
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {totalPages > 1 && (
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          disabled={historyPage === 1}
                          onClick={() => setHistoryPage((p) => p - 1)}
                          className="px-3 py-1.5 border border-[#E8DCD0] text-xs disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          disabled={historyPage === totalPages}
                          onClick={() => setHistoryPage((p) => p + 1)}
                          className="px-3 py-1.5 border border-[#E8DCD0] text-xs disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* PROFILE SETTINGS TAB */}
            {tab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-white border border-[#E8DCD0] p-6 sm:p-8 max-w-2xl space-y-5"
              >
                <div>
                  <h2 className="font-display text-2xl text-[#211B1B]">Private Client Settings</h2>
                  <p className="text-xs text-[#6E645E] mt-1">
                    Stored securely in your private profile and visible only to you and studio
                    directors.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="cp-name"
                      className="block text-xs uppercase tracking-[0.08em] text-[#6E645E] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="cp-name"
                      type="text"
                      required
                      maxLength={STUDIO_LIMITS.CLIENT_NAME_MAX}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8F4EE] border border-[#E8DCD0] text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cp-phone"
                      className="block text-xs uppercase tracking-[0.08em] text-[#6E645E] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="cp-phone"
                      type="tel"
                      maxLength={STUDIO_LIMITS.PHONE_MAX}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (415) 555-0192"
                      className="w-full px-3.5 py-2.5 bg-[#F8F4EE] border border-[#E8DCD0] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cp-email"
                    className="block text-xs uppercase tracking-[0.08em] text-[#6E645E] mb-1.5"
                  >
                    Verified Account Email
                  </label>
                  <input
                    id="cp-email"
                    type="email"
                    disabled
                    value={profile?.email || user.email || ''}
                    className="w-full px-3.5 py-2.5 bg-[#E8DCD0]/40 border border-[#E8DCD0] text-sm text-[#6E645E]"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1.5">
                    <label
                      htmlFor="cp-notes"
                      className="block text-xs uppercase tracking-[0.08em] text-[#6E645E]"
                    >
                      Hair Formula &amp; Preference Notes
                    </label>
                    <span className="font-mono text-xs text-[#786E68] tabular-nums">
                      {hairNotes.length}/{STUDIO_LIMITS.NOTES_MAX}
                    </span>
                  </div>
                  <textarea
                    id="cp-notes"
                    rows={3}
                    maxLength={STUDIO_LIMITS.NOTES_MAX}
                    value={hairNotes}
                    onChange={(e) => setHairNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F8F4EE] border border-[#E8DCD0] text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors"
                >
                  {savingProfile ? 'Saving…' : 'Save Profile Settings'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
