import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { DEFAULT_SERVICES, DEFAULT_STYLISTS } from '../data/studioCatalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  STUDIO_LIMITS,
  sanitizeShortId,
  sanitizeText,
} from '../lib/validation';
import type {
  AppointmentRecord,
  AppointmentStatus,
  ClientProfile,
  StudioService,
  StudioStylist,
} from '../types/studio';

const BOOTSTRAP_ADMIN_EMAIL = 'dgdigitalwebteam@gmail.com';

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (user.email === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchActiveServices(): Promise<StudioService[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudioService);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllServicesAdmin(): Promise<StudioService[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudioService);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchActiveStylists(): Promise<StudioStylist[]> {
  const path = 'stylists';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudioStylist);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllStylistsAdmin(): Promise<StudioStylist[]> {
  const path = 'stylists';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudioStylist);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Seeds the initial 6 services and 3 stylists (9 documents <= 10 limit) via an explicit admin action.
 */
export async function seedStudioCatalog(): Promise<{ addedCount: number }> {
  try {
    const [existingServices, existingStylists] = await Promise.all([
      fetchAllServicesAdmin(),
      fetchAllStylistsAdmin(),
    ]);

    const serviceIds = new Set(existingServices.map((s) => s.id));
    const stylistIds = new Set(existingStylists.map((s) => s.id));

    const batch = writeBatch(db);
    let addedCount = 0;

    for (const svc of DEFAULT_SERVICES) {
      if (!serviceIds.has(svc.id)) {
        batch.set(doc(db, 'services', svc.id), {
          ...svc,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        addedCount += 1;
      }
    }

    for (const sty of DEFAULT_STYLISTS) {
      if (!stylistIds.has(sty.id)) {
        batch.set(doc(db, 'stylists', sty.id), {
          ...sty,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        addedCount += 1;
      }
    }

    if (addedCount > 0) {
      await batch.commit();
    }

    return { addedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'services_and_stylists');
  }
}

export async function saveServiceAdmin(
  service: Omit<StudioService, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = sanitizeShortId(service.id);
  const path = `services/${id}`;
  const cleanPayload = {
    name: sanitizeText(service.name, STUDIO_LIMITS.NAME_MAX),
    category: service.category,
    description: sanitizeText(service.description, STUDIO_LIMITS.DESCRIPTION_MAX),
    durationMinutes: Math.max(
      STUDIO_LIMITS.DURATION_MIN,
      Math.min(STUDIO_LIMITS.DURATION_MAX, Math.round(service.durationMinutes))
    ),
    priceCents: Math.max(
      STUDIO_LIMITS.PRICE_MIN_CENTS,
      Math.min(STUDIO_LIMITS.PRICE_MAX_CENTS, Math.round(service.priceCents))
    ),
    featured: Boolean(service.featured),
    active: Boolean(service.active),
    imageKey: sanitizeShortId(service.imageKey || 'svc_cut'),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'services', id), {
        id,
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'services', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function toggleServiceActiveAdmin(serviceId: string, active: boolean): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await updateDoc(doc(db, 'services', serviceId), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveStylistAdmin(
  stylist: Omit<StudioStylist, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = sanitizeShortId(stylist.id);
  const path = `stylists/${id}`;
  const cleanSpecialties = stylist.specialties
    .map((s) => sanitizeText(s, STUDIO_LIMITS.SPECIALTY_CHAR_MAX))
    .filter(Boolean)
    .slice(0, STUDIO_LIMITS.SPECIALTIES_MAX);

  const cleanPayload = {
    name: sanitizeText(stylist.name, STUDIO_LIMITS.NAME_MAX),
    roleTitle: sanitizeText(stylist.roleTitle, STUDIO_LIMITS.NAME_MAX),
    bio: sanitizeText(stylist.bio, STUDIO_LIMITS.DESCRIPTION_MAX),
    specialties: cleanSpecialties.length > 0 ? cleanSpecialties : ['Precision Styling'],
    yearsExperience: Math.max(
      STUDIO_LIMITS.YEARS_EXP_MIN,
      Math.min(STUDIO_LIMITS.YEARS_EXP_MAX, Math.round(stylist.yearsExperience))
    ),
    active: Boolean(stylist.active),
    imageKey: sanitizeShortId(stylist.imageKey || 'sty_elena'),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'stylists', id), {
        id,
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'stylists', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function toggleStylistActiveAdmin(stylistId: string, active: boolean): Promise<void> {
  const path = `stylists/${stylistId}`;
  try {
    await updateDoc(doc(db, 'stylists', stylistId), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function ensureClientProfile(user: User): Promise<ClientProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as ClientProfile;
    }
    const newProfile: ClientProfile = {
      uid: user.uid,
      displayName: sanitizeText(
        user.displayName || user.email?.split('@')[0] || 'Studio Guest',
        STUDIO_LIMITS.CLIENT_NAME_MAX
      ),
      email: sanitizeText(user.email || '', STUDIO_LIMITS.EMAIL_MAX),
      phone: '',
      hairNotes: '',
    };
    await setDoc(ref, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateClientProfile(
  uid: string,
  updates: { displayName: string; phone: string; hairNotes: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: sanitizeText(updates.displayName, STUDIO_LIMITS.CLIENT_NAME_MAX),
      phone: sanitizeText(updates.phone, STUDIO_LIMITS.PHONE_MAX),
      hairNotes: sanitizeText(updates.hairNotes, STUDIO_LIMITS.NOTES_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createAppointment(input: {
  clientId: string;
  clientName: string;
  service: StudioService;
  stylist: StudioStylist;
  appointmentDate: string;
  timeSlot: string;
  notes: string;
}): Promise<string> {
  const id = `appt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `appointments/${id}`;
  try {
    await setDoc(doc(db, 'appointments', id), {
      clientId: input.clientId,
      clientName: sanitizeText(input.clientName, STUDIO_LIMITS.CLIENT_NAME_MAX),
      serviceId: input.service.id,
      serviceName: sanitizeText(input.service.name, STUDIO_LIMITS.NAME_MAX),
      stylistId: input.stylist.id,
      stylistName: sanitizeText(input.stylist.name, STUDIO_LIMITS.NAME_MAX),
      appointmentDate: input.appointmentDate,
      timeSlot: input.timeSlot,
      durationMinutes: input.service.durationMinutes,
      priceCents: input.service.priceCents,
      notes: sanitizeText(input.notes, STUDIO_LIMITS.NOTES_MAX),
      status: 'confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function rescheduleAppointment(
  appointmentId: string,
  appointmentDate: string,
  timeSlot: string,
  notes: string
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      appointmentDate,
      timeSlot,
      notes: sanitizeText(notes, STUDIO_LIMITS.NOTES_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelAppointment(appointmentId: string): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function sortAppointments(list: AppointmentRecord[]): AppointmentRecord[] {
  return [...list].sort((a, b) => {
    const dateCompare = a.appointmentDate.localeCompare(b.appointmentDate);
    if (dateCompare !== 0) return dateCompare;
    return a.timeSlot.localeCompare(b.timeSlot);
  });
}

export function subscribeToMyAppointments(
  uid: string,
  onData: (appointments: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'appointments';
  const q = query(collection(db, path), where('clientId', '==', uid), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AppointmentRecord, 'id'>),
      }));
      onData(sortAppointments(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeToAllAppointmentsAdmin(
  onData: (appointments: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'appointments';
  const q = query(collection(db, path), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AppointmentRecord, 'id'>),
      }));
      onData(sortAppointments(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}
