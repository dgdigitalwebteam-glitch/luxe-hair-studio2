import type { AppointmentStatus, ServiceCategory } from '../types/studio';

/**
 * Validation constraints synchronized directly with firebase-blueprint.json and firestore.rules.
 */
export const STUDIO_PATTERNS = {
  ID: /^[a-zA-Z0-9_-]+$/,
  DATE: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  TIME: /^[0-9]{2}:[0-9]{2}$/,
} as const;

export const STUDIO_LIMITS = {
  ID_MAX: 128,
  SHORT_ID_MAX: 64,
  NAME_MIN: 2,
  NAME_MAX: 80,
  CLIENT_NAME_MIN: 1,
  CLIENT_NAME_MAX: 80,
  EMAIL_MAX: 120,
  PHONE_MAX: 24,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 400,
  NOTES_MAX: 300,
  SPECIALTIES_MAX: 6,
  SPECIALTY_CHAR_MAX: 40,
  DURATION_MIN: 15,
  DURATION_MAX: 360,
  PRICE_MIN_CENTS: 1000,
  PRICE_MAX_CENTS: 250000,
  YEARS_EXP_MIN: 1,
  YEARS_EXP_MAX: 60,
} as const;

export const SERVICE_CATEGORIES: readonly ServiceCategory[] = [
  'Cut & Styling',
  'Color & Balayage',
  'Botanical Treatments',
  'Editorial & Bridal',
];

export const APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  'confirmed',
  'completed',
  'cancelled',
];

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeShortId(value: string): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, STUDIO_LIMITS.SHORT_ID_MAX);
  return cleaned || `item_${Date.now()}`;
}

export function validateAppointmentDraft(input: {
  clientId: string;
  clientName: string;
  serviceId: string;
  stylistId: string;
  appointmentDate: string;
  timeSlot: string;
  notes: string;
}): string | null {
  if (!STUDIO_PATTERNS.ID.test(input.clientId) || input.clientId.length > STUDIO_LIMITS.ID_MAX) {
    return 'Invalid client account identifier.';
  }
  const cleanName = sanitizeText(input.clientName, STUDIO_LIMITS.CLIENT_NAME_MAX);
  if (cleanName.length < STUDIO_LIMITS.CLIENT_NAME_MIN) {
    return 'Please enter your name for the reservation.';
  }
  if (!STUDIO_PATTERNS.ID.test(input.serviceId) || input.serviceId.length > STUDIO_LIMITS.SHORT_ID_MAX) {
    return 'Please select a valid studio service.';
  }
  if (!STUDIO_PATTERNS.ID.test(input.stylistId) || input.stylistId.length > STUDIO_LIMITS.SHORT_ID_MAX) {
    return 'Please select a valid stylist.';
  }
  if (!STUDIO_PATTERNS.DATE.test(input.appointmentDate)) {
    return 'Please choose a valid appointment date.';
  }
  if (!STUDIO_PATTERNS.TIME.test(input.timeSlot)) {
    return 'Please choose a valid appointment time.';
  }
  if (input.notes.trim().length > STUDIO_LIMITS.NOTES_MAX) {
    return `Styling notes must be ${STUDIO_LIMITS.NOTES_MAX} characters or fewer.`;
  }
  return null;
}

export function validateProfileDraft(input: {
  displayName: string;
  phone: string;
  hairNotes: string;
}): string | null {
  const name = sanitizeText(input.displayName, STUDIO_LIMITS.CLIENT_NAME_MAX);
  if (name.length < 1) {
    return 'Display name is required.';
  }
  if (input.phone.trim().length > STUDIO_LIMITS.PHONE_MAX) {
    return `Phone number must be ${STUDIO_LIMITS.PHONE_MAX} characters or fewer.`;
  }
  if (input.hairNotes.trim().length > STUDIO_LIMITS.NOTES_MAX) {
    return `Hair & formula notes must be ${STUDIO_LIMITS.NOTES_MAX} characters or fewer.`;
  }
  return null;
}

export function formatPriceCents(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
}
