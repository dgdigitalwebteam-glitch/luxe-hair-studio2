export type ServiceCategory =
  | 'Cut & Styling'
  | 'Color & Balayage'
  | 'Botanical Treatments'
  | 'Editorial & Bridal';

export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled';

export interface StudioService {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  durationMinutes: number;
  priceCents: number;
  featured: boolean;
  active: boolean;
  imageKey: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudioStylist {
  id: string;
  name: string;
  roleTitle: string;
  bio: string;
  specialties: string[];
  yearsExperience: number;
  active: boolean;
  imageKey: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  hairNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppointmentRecord {
  id: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  stylistId: string;
  stylistName: string;
  appointmentDate: string;
  timeSlot: string;
  durationMinutes: number;
  priceCents: number;
  notes: string;
  status: AppointmentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}
