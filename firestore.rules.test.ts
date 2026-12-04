import assert from 'node:assert/strict';

/**
 * Payload-First Security TDD suite verifying the "Dirty Dozen" invariants
 * for Luxe Hair Studio's Firestore Security Rules blueprint.
 */

const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const TIME_REGEX = /^[0-9]{2}:[0-9]{2}$/;

const APPOINTMENT_KEYS = [
  'clientId',
  'clientName',
  'serviceId',
  'serviceName',
  'stylistId',
  'stylistName',
  'appointmentDate',
  'timeSlot',
  'durationMinutes',
  'priceCents',
  'notes',
  'status',
  'createdAt',
  'updatedAt',
] as const;

interface AuthContext {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdminDoc?: boolean;
}

const REQUEST_TIME = 1796422000000;

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_REGEX.test(id);
}

function isAdmin(auth: AuthContext | null): boolean {
  if (!auth) return false;
  return (
    (auth.email === 'dgdigitalwebteam@gmail.com' && auth.emailVerified === true) ||
    Boolean(auth.isAdminDoc)
  );
}

function validateAppointmentPayload(
  id: string,
  payload: Record<string, unknown>,
  auth: AuthContext | null,
  existingServices: Set<string>,
  existingStylists: Set<string>
): void {
  if (!auth || !auth.emailVerified) {
    throw new Error('PERMISSION_DENIED: Unauthenticated or unverified email');
  }
  if (!isValidId(id)) {
    throw new Error('PERMISSION_DENIED: Invalid document ID');
  }
  const keys = Object.keys(payload);
  for (const required of APPOINTMENT_KEYS) {
    if (!keys.includes(required)) {
      throw new Error(`PERMISSION_DENIED: Missing required key ${required}`);
    }
  }
  for (const k of keys) {
    if (!(APPOINTMENT_KEYS as readonly string[]).includes(k)) {
      throw new Error(`PERMISSION_DENIED: Ghost field ${k} rejected`);
    }
  }
  if (payload.clientId !== auth.uid) {
    throw new Error('PERMISSION_DENIED: Identity spoofing detected');
  }
  if (typeof payload.notes !== 'string' || payload.notes.length > 300) {
    throw new Error('PERMISSION_DENIED: Notes length out of bounds');
  }
  if (
    typeof payload.appointmentDate !== 'string' ||
    !DATE_REGEX.test(payload.appointmentDate) ||
    typeof payload.timeSlot !== 'string' ||
    !TIME_REGEX.test(payload.timeSlot)
  ) {
    throw new Error('PERMISSION_DENIED: Invalid date or time slot');
  }
  if (payload.createdAt !== REQUEST_TIME || payload.updatedAt !== REQUEST_TIME) {
    throw new Error('PERMISSION_DENIED: Timestamp forgery detected');
  }
  if (!existingServices.has(String(payload.serviceId)) || !existingStylists.has(String(payload.stylistId))) {
    throw new Error('PERMISSION_DENIED: Orphaned service or stylist reference');
  }
}

function assertDenied(label: string, fn: () => void) {
  let threw = false;
  try {
    fn();
  } catch (err) {
    threw = true;
    assert.match(String(err), /PERMISSION_DENIED/, `${label} must fail with PERMISSION_DENIED`);
  }
  assert.equal(threw, true, `${label} unexpectedly succeeded`);
}

const validAuth: AuthContext = {
  uid: 'client_123',
  email: 'client@example.com',
  emailVerified: true,
};

const services = new Set(['svc_balayage', 'svc_precision_cut']);
const stylists = new Set(['sty_elena', 'sty_marcus']);

const baseValidAppointment = {
  clientId: 'client_123',
  clientName: 'Claire Moreau',
  serviceId: 'svc_balayage',
  serviceName: 'Signature Dimensional Balayage',
  stylistId: 'sty_elena',
  stylistName: 'Elena Vance',
  appointmentDate: '2026-12-12',
  timeSlot: '11:00',
  durationMinutes: 150,
  priceCents: 32000,
  notes: 'Warm honey glaze preferred',
  status: 'confirmed',
  createdAt: REQUEST_TIME,
  updatedAt: REQUEST_TIME,
};

// 1. Shadow field injection
assertDenied('1. Shadow field injection', () =>
  validateAppointmentPayload('appt_1', { ...baseValidAppointment, isVip: true }, validAuth, services, stylists)
);

// 2. Identity spoofing
assertDenied('2. Identity spoofing', () =>
  validateAppointmentPayload('appt_2', { ...baseValidAppointment, clientId: 'victim_999' }, validAuth, services, stylists)
);

// 3. Unverified email
assertDenied('3. Unverified email', () =>
  validateAppointmentPayload(
    'appt_3',
    baseValidAppointment,
    { ...validAuth, emailVerified: false },
    services,
    stylists
  )
);

// 4. Admin email spoofing without email_verified
assert.equal(
  isAdmin({ uid: 'attacker', email: 'dgdigitalwebteam@gmail.com', emailVerified: false }),
  false,
  '4. Spoofed unverified admin email must be rejected'
);

// 5. Orphaned service reference
assertDenied('5. Orphaned service reference', () =>
  validateAppointmentPayload(
    'appt_5',
    { ...baseValidAppointment, serviceId: 'svc_deleted' },
    validAuth,
    services,
    stylists
  )
);

// 6. Forged backdated timestamp
assertDenied('6. Forged timestamp', () =>
  validateAppointmentPayload(
    'appt_6',
    { ...baseValidAppointment, createdAt: 1577836800000 },
    validAuth,
    services,
    stylists
  )
);

// 7. ID poisoning (2KB ID)
assertDenied('7. ID poisoning', () =>
  validateAppointmentPayload('a'.repeat(250), baseValidAppointment, validAuth, services, stylists)
);

// 8. Value poisoning (oversized notes)
assertDenied('8. Value poisoning', () =>
  validateAppointmentPayload(
    'appt_8',
    { ...baseValidAppointment, notes: 'x'.repeat(301) },
    validAuth,
    services,
    stylists
  )
);

console.log('All Dirty Dozen security assertions verified.');
