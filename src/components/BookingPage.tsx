import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar as CalendarIcon, Check, Clock, UserCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import { STUDIO_TIME_SLOTS } from '../data/studioCatalog';
import {
  STUDIO_LIMITS,
  formatDuration,
  formatPriceCents,
  validateAppointmentDraft,
} from '../lib/validation';
import { createAppointment, seedStudioCatalog } from '../services/firestoreService';
import type { ClientProfile, StudioService, StudioStylist } from '../types/studio';
import { StudioMedia } from './StudioMedia';

interface BookingPageProps {
  services: StudioService[];
  stylists: StudioStylist[];
  initialServiceId?: string;
  initialStylistId?: string;
  user: User | null;
  profile: ClientProfile | null;
  isAdmin: boolean;
  catalogSyncedInDb: boolean;
  onCatalogSynced: () => Promise<void>;
  onSignIn: () => Promise<void>;
  onGoToPortal: () => void;
}

const STEPS = [
  { id: 1, label: 'Service' },
  { id: 2, label: 'Stylist' },
  { id: 3, label: 'Date' },
  { id: 4, label: 'Time' },
  { id: 5, label: 'Guest Info' },
  { id: 6, label: 'Review' },
  { id: 7, label: 'Confirmed' },
] as const;

export function BookingPage({
  services,
  stylists,
  initialServiceId,
  initialStylistId,
  user,
  profile,
  isAdmin,
  catalogSyncedInDb,
  onCatalogSynced,
  onSignIn,
  onGoToPortal,
}: BookingPageProps) {
  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);
  const activeStylists = useMemo(() => stylists.filter((s) => s.active), [stylists]);

  const [step, setStep] = useState<number>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || activeServices[0]?.id || ''
  );
  const [selectedStylistId, setSelectedStylistId] = useState<string>(
    initialStylistId || activeStylists[0]?.id || ''
  );

  // Build next 28 calendar days starting tomorrow for a rich month-style grid
  const calendarDays = useMemo(() => {
    const days: {
      iso: string;
      dayNum: string;
      monthLabel: string;
      weekday: string;
      isClosed: boolean;
    }[] = [];
    const cursor = new Date();
    cursor.setDate(cursor.getDate() + 1);
    for (let i = 0; i < 28; i += 1) {
      const yyyy = cursor.getFullYear();
      const mm = String(cursor.getMonth() + 1).padStart(2, '0');
      const dd = String(cursor.getDate()).padStart(2, '0');
      days.push({
        iso: `${yyyy}-${mm}-${dd}`,
        dayNum: dd,
        monthLabel: cursor.toLocaleDateString('en-US', { month: 'short' }),
        weekday: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
        isClosed: cursor.getDay() === 1, // Closed Mondays
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return days;
  }, []);

  const firstOpenDay = calendarDays.find((d) => !d.isClosed)?.iso ?? '';
  const [selectedDate, setSelectedDate] = useState<string>(firstOpenDay);
  const [selectedTime, setSelectedTime] = useState<string>(STUDIO_TIME_SLOTS[1]);
  const [clientName, setClientName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialServiceId) setSelectedServiceId(initialServiceId);
  }, [initialServiceId]);

  useEffect(() => {
    if (initialStylistId) setSelectedStylistId(initialStylistId);
  }, [initialStylistId]);

  useEffect(() => {
    if (profile?.displayName && !clientName) {
      setClientName(profile.displayName);
    } else if (user?.displayName && !clientName) {
      setClientName(user.displayName);
    } else if (user?.email && !clientName) {
      setClientName(user.email.split('@')[0]);
    }
  }, [profile, user, clientName]);

  const selectedService =
    activeServices.find((s) => s.id === selectedServiceId) || activeServices[0];
  const selectedStylist =
    activeStylists.find((s) => s.id === selectedStylistId) || activeStylists[0];

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSigningIn(true);
    try {
      await onSignIn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleConfirmBooking = async () => {
    setErrorMsg(null);
    if (!user) {
      setErrorMsg('Please sign in with Google to verify your reservation.');
      return;
    }
    if (!selectedService || !selectedStylist) {
      setErrorMsg('Please choose both a service and a stylist.');
      return;
    }
    const validationErr = validateAppointmentDraft({
      clientId: user.uid,
      clientName,
      serviceId: selectedService.id,
      stylistId: selectedStylist.id,
      appointmentDate: selectedDate,
      timeSlot: selectedTime,
      notes,
    });
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }
    if (!catalogSyncedInDb && !isAdmin) {
      setErrorMsg(
        'Studio catalog is awaiting initial publication by an administrator before live bookings can be saved.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (!catalogSyncedInDb && isAdmin) {
        await seedStudioCatalog();
        await onCatalogSynced();
      }
      const id = await createAppointment({
        clientId: user.uid,
        clientName,
        service: selectedService,
        stylist: selectedStylist,
        appointmentDate: selectedDate,
        timeSlot: selectedTime,
        notes,
      });
      setConfirmedId(id);
      setStep(7);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to complete booking. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    setErrorMsg(null);
    if (step === 5 && clientName.trim().length < 1) {
      setErrorMsg('Please enter a guest name before reviewing your booking.');
      return;
    }
    setStep((s) => Math.min(6, s + 1));
  };

  return (
    <div className="bg-[#F8F4EE] min-h-screen py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
        {/* Header & 7-Step Progress Indicator */}
        <div className="space-y-6 pb-8 border-b border-[#E8DCD0]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#70243C] font-medium mb-2">
                Private Studio Reservation
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B]">
                Reserve Your Appointment
              </h1>
            </div>
            <p className="font-mono text-xs text-[#6E645E] tabular-nums">
              Step {step} of 7 · {STEPS[step - 1]?.label}
            </p>
          </div>

          <ol className="grid grid-cols-7 gap-2" aria-label="Booking progress">
            {STEPS.map((item) => {
              const completed = step > item.id || (step === 7 && item.id === 7);
              const current = step === item.id;
              return (
                <li key={item.id} className="space-y-1.5">
                  <div
                    className={`h-1.5 transition-colors ${
                      completed
                        ? 'bg-[#70243C]'
                        : current
                          ? 'bg-[#C39A70]'
                          : 'bg-[#E8DCD0]'
                    }`}
                  />
                  <button
                    type="button"
                    disabled={item.id === 7 || step === 7 || item.id > step}
                    onClick={() => item.id < step && setStep(item.id)}
                    className={`hidden sm:block text-[11px] uppercase tracking-[0.08em] truncate w-full text-left ${
                      current
                        ? 'text-[#70243C] font-semibold'
                        : completed
                          ? 'text-[#211B1B]'
                          : 'text-[#786E68]'
                    }`}
                  >
                    0{item.id}. {item.label}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Split Layout: Main Step Panel + Sticky Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E8DCD0] p-6 sm:p-8 space-y-8">
            {/* STEP 1: CHOOSE A SERVICE */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl text-[#211B1B]">01. Choose a Service</h2>
                  <p className="text-sm text-[#6E645E] mt-1">
                    Select your primary cut, dimensional color, or botanical scalp ritual.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeServices.map((svc) => {
                    const selected = svc.id === selectedService?.id;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setSelectedServiceId(svc.id)}
                        className={`text-left border p-4 transition-colors flex flex-col justify-between gap-3 ${
                          selected
                            ? 'border-[#70243C] bg-[#F8F4EE]'
                            : 'border-[#E8DCD0] bg-white hover:border-[#C39A70]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <p className="text-[11px] uppercase tracking-[0.1em] text-[#70243C]">
                            {svc.category}
                          </p>
                          <p className="font-display text-2xl text-[#211B1B]">{svc.name}</p>
                          <p className="text-xs text-[#6E645E] line-clamp-2">{svc.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#E8DCD0] text-xs font-mono tabular-nums">
                          <span className="text-[#6E645E]">{formatDuration(svc.durationMinutes)}</span>
                          <span className="font-medium text-[#211B1B]">
                            {formatPriceCents(svc.priceCents)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: CHOOSE A STYLIST */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl text-[#211B1B]">02. Choose a Stylist</h2>
                  <p className="text-sm text-[#6E645E] mt-1">
                    Pair your service with the creative director or specialist suited to your hair.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {activeStylists.map((sty) => {
                    const selected = sty.id === selectedStylist?.id;
                    return (
                      <button
                        key={sty.id}
                        type="button"
                        onClick={() => setSelectedStylistId(sty.id)}
                        className={`text-left border p-4 transition-colors grid grid-cols-1 sm:grid-cols-12 gap-5 items-center ${
                          selected
                            ? 'border-[#70243C] bg-[#F8F4EE]'
                            : 'border-[#E8DCD0] bg-white hover:border-[#C39A70]'
                        }`}
                      >
                        <div className="sm:col-span-3 aspect-[3/4] sm:aspect-square overflow-hidden bg-[#E8DCD0]">
                          <StudioMedia
                            imageKey={sty.imageKey}
                            alt={sty.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="sm:col-span-9 space-y-2">
                          <div className="flex items-center justify-between gap-4">
                            <p className="text-xs uppercase tracking-[0.1em] text-[#70243C]">
                              {sty.roleTitle}
                            </p>
                            <span className="text-xs font-mono text-[#6E645E] tabular-nums">
                              {sty.yearsExperience} yrs exp.
                            </span>
                          </div>
                          <h3 className="font-display text-2xl text-[#211B1B]">{sty.name}</h3>
                          <p className="text-xs text-[#6E645E] leading-relaxed">{sty.bio}</p>
                          <p className="text-xs text-[#211B1B]/80">{sty.specialties.join(' · ')}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: SELECT A DATE */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl text-[#211B1B]">03. Select a Date</h2>
                  <p className="text-sm text-[#6E645E] mt-1">
                    Our Pacific Heights atelier welcomes guests Tuesday through Sunday. Mondays are
                    closed for education.
                  </p>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-7 gap-2.5">
                  {calendarDays.map((day) => {
                    const selected = day.iso === selectedDate;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        disabled={day.isClosed}
                        onClick={() => setSelectedDate(day.iso)}
                        className={`p-3 border text-center transition-colors ${
                          day.isClosed
                            ? 'bg-[#F8F4EE]/60 border-[#E8DCD0] text-[#786E68]/50 cursor-not-allowed'
                            : selected
                              ? 'bg-[#70243C] border-[#70243C] text-[#F8F4EE]'
                              : 'bg-white border-[#E8DCD0] text-[#211B1B] hover:border-[#70243C]'
                        }`}
                      >
                        <span className="block text-[11px] uppercase opacity-75">
                          {day.weekday}
                        </span>
                        <span className="block font-display text-2xl tabular-nums leading-tight my-0.5">
                          {day.dayNum}
                        </span>
                        <span className="block text-[11px] opacity-80">
                          {day.isClosed ? 'Closed' : day.monthLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4: SELECT AN AVAILABLE TIME */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl text-[#211B1B]">
                    04. Select an Available Time
                  </h2>
                  <p className="text-sm text-[#6E645E] mt-1">
                    Open studio chair times for{' '}
                    <span className="font-mono text-[#211B1B]">{selectedDate}</span> with{' '}
                    {selectedStylist?.name}.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {STUDIO_TIME_SLOTS.map((slot) => {
                    const selected = slot === selectedTime;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`py-4 px-3 border text-center transition-colors ${
                          selected
                            ? 'bg-[#70243C] border-[#70243C] text-[#F8F4EE]'
                            : 'bg-white border-[#E8DCD0] text-[#211B1B] hover:border-[#70243C]'
                        }`}
                      >
                        <span className="block font-mono text-base tabular-nums">{slot}</span>
                        <span className="block text-[11px] opacity-80 mt-1">
                          {selected ? 'Selected' : 'Available'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 5: ENTER CUSTOMER INFORMATION */}
            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl text-[#211B1B]">
                    05. Guest Information
                  </h2>
                  <p className="text-sm text-[#6E645E] mt-1">
                    Share your name and any color history or texture notes for your stylist.
                  </p>
                </div>

                {!user && (
                  <div className="p-5 bg-[#F8F4EE] border border-[#E8DCD0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-[#211B1B]">
                        Google Account Verification Required
                      </p>
                      <p className="text-xs text-[#6E645E]">
                        Sign in to link your reservation to your private Luxe Hair Studio portal.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={handleGoogleSignIn}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium hover:bg-[#571B2E] transition-colors whitespace-nowrap shrink-0"
                    >
                      <UserCheck className="w-4 h-4" />
                      {signingIn ? 'Signing In…' : 'Sign in with Google'}
                    </button>
                  </div>
                )}

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="bk-guest-name"
                      className="block text-xs uppercase tracking-[0.1em] text-[#6E645E] mb-1.5"
                    >
                      Guest Full Name *
                    </label>
                    <input
                      id="bk-guest-name"
                      type="text"
                      required
                      maxLength={STUDIO_LIMITS.CLIENT_NAME_MAX}
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Claire Moreau"
                      className="w-full px-4 py-3 bg-[#F8F4EE] border border-[#E8DCD0] text-sm text-[#211B1B] focus:outline-none focus:border-[#70243C]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="bk-guest-notes"
                        className="block text-xs uppercase tracking-[0.1em] text-[#6E645E]"
                      >
                        Hair History &amp; Consultation Notes
                      </label>
                      <span className="font-mono text-xs text-[#786E68] tabular-nums">
                        {notes.length}/{STUDIO_LIMITS.NOTES_MAX}
                      </span>
                    </div>
                    <textarea
                      id="bk-guest-notes"
                      rows={4}
                      maxLength={STUDIO_LIMITS.NOTES_MAX}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional: previous color treatments, inspiration, or scalp sensitivities"
                      className="w-full px-4 py-3 bg-[#F8F4EE] border border-[#E8DCD0] text-sm text-[#211B1B] focus:outline-none focus:border-[#70243C] resize-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: REVIEW BOOKING */}
            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl text-[#211B1B]">
                    06. Review &amp; Confirm
                  </h2>
                  <p className="text-sm text-[#6E645E] mt-1">
                    Verify your reservation details prior to submitting to the studio ledger.
                  </p>
                </div>

                <div className="divide-y divide-[#E8DCD0] border border-[#E8DCD0] bg-[#F8F4EE]">
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.08em] text-[#6E645E]">Service</p>
                      <p className="font-display text-xl text-[#211B1B]">
                        {selectedService?.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-medium text-[#70243C] underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.08em] text-[#6E645E]">Stylist</p>
                      <p className="font-display text-xl text-[#211B1B]">
                        {selectedStylist?.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-medium text-[#70243C] underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.08em] text-[#6E645E]">
                        Date &amp; Time
                      </p>
                      <p className="font-mono text-sm text-[#211B1B] tabular-nums">
                        {selectedDate} · {selectedTime}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-xs font-medium text-[#70243C] underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.08em] text-[#6E645E]">Guest</p>
                      <p className="text-sm font-medium text-[#211B1B]">{clientName}</p>
                      {notes && <p className="text-xs text-[#6E645E] mt-1">{notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(5)}
                      className="text-xs font-medium text-[#70243C] underline"
                    >
                      Edit
                    </button>
                  </div>
                </div>

                {!user && (
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleGoogleSignIn}
                    className="w-full py-3.5 px-6 bg-[#211B1B] text-[#F8F4EE] text-sm font-medium hover:bg-[#70243C] transition-colors"
                  >
                    {signingIn ? 'Connecting Google Account…' : 'Sign in with Google to Confirm'}
                  </button>
                )}
              </div>
            )}

            {/* STEP 7: CONFIRMATION RECEIPT */}
            {step === 7 && confirmedId && (
              <div className="space-y-6 py-4">
                <div className="flex items-center gap-3 text-[#2E5A36]">
                  <Check className="w-5 h-5" />
                  <span className="text-xs uppercase tracking-[0.14em] font-semibold">
                    Booking Confirmed
                  </span>
                </div>
                <h2 className="font-display text-4xl text-[#211B1B]">
                  We look forward to welcoming you, {clientName}.
                </h2>
                <div className="p-6 bg-[#F8F4EE] border border-[#E8DCD0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-[#6E645E]">Booking Reference</p>
                    <p className="font-mono text-xs text-[#211B1B] mt-0.5">{confirmedId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#6E645E]">Date &amp; Time</p>
                    <p className="font-mono text-xs text-[#211B1B] tabular-nums mt-0.5">
                      {selectedDate} at {selectedTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#6E645E]">Service</p>
                    <p className="font-medium text-[#211B1B] mt-0.5">{selectedService?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#6E645E]">Stylist</p>
                    <p className="font-medium text-[#211B1B] mt-0.5">{selectedStylist?.name}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onGoToPortal}
                    className="px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors"
                  >
                    Open Client Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedId(null);
                      setNotes('');
                      setStep(1);
                    }}
                    className="px-5 py-3 border border-[#E8DCD0] text-xs font-medium text-[#211B1B]"
                  >
                    Book Another Session
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-4 bg-[#FDF4F3] border border-[#DFB6B2] text-xs text-[#7D241E]"
              >
                {errorMsg}
              </div>
            )}

            {/* Step Navigation Footer */}
            {step < 7 && (
              <div className="pt-6 border-t border-[#E8DCD0] flex items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => {
                    setErrorMsg(null);
                    setStep((s) => Math.max(1, s - 1));
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E8DCD0] text-xs font-medium text-[#211B1B] hover:border-[#211B1B] disabled:opacity-40 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Previous
                </button>

                {step < 6 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors"
                  >
                    Continue
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting || !user}
                    onClick={handleConfirmBooking}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#70243C] text-[#F8F4EE] text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#571B2E] transition-colors disabled:opacity-50"
                  >
                    {submitting
                      ? 'Saving Reservation…'
                      : !catalogSyncedInDb && isAdmin
                        ? 'Publish Catalog & Confirm'
                        : 'Confirm Reservation'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sticky Right Summary Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-white border border-[#E8DCD0] p-6 space-y-5">
            <div className="pb-4 border-b border-[#E8DCD0]">
              <p className="text-xs uppercase tracking-[0.14em] text-[#70243C] font-medium">
                Reservation Summary
              </p>
              <h3 className="font-display text-2xl text-[#211B1B] mt-1">
                {selectedService?.name || 'Select a service'}
              </h3>
            </div>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#6E645E]">Stylist</span>
                <span className="font-medium text-[#211B1B] text-right">
                  {selectedStylist?.name || '—'}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#6E645E] inline-flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5" /> Date
                </span>
                <span className="font-mono text-xs text-[#211B1B] tabular-nums">
                  {selectedDate || '—'}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#6E645E] inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Time
                </span>
                <span className="font-mono text-xs text-[#211B1B] tabular-nums">
                  {selectedTime || '—'}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#6E645E]">Duration</span>
                <span className="tabular-nums text-[#211B1B]">
                  {selectedService ? formatDuration(selectedService.durationMinutes) : '—'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8DCD0] flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.1em] text-[#6E645E]">
                Estimated Total
              </span>
              <span className="font-display text-3xl text-[#211B1B] tabular-nums">
                {selectedService ? formatPriceCents(selectedService.priceCents) : '—'}
              </span>
            </div>

            <p className="text-[11px] text-[#786E68] leading-relaxed">
              No deposit required today. Free cancellation or rescheduling up to 24 hours prior in
              your Client Portal.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
