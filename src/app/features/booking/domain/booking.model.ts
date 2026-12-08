export interface TimeSlot {
  startsAt: string;
  endsAt: string;
  available: boolean;
  label: string;
}

export interface DayAvailability {
  date: string; // YYYY-MM-DD
  slots: TimeSlot[];
}

export interface CreateHoldCommand {
  resourceId: string;
  startsAt: string;
  endsAt: string;
}

export interface Booking {
  id: string;
  resourceId: string;
  startsAt: string;
  endsAt: string;
  status: 'held' | 'confirmed' | 'cancelled' | 'expired';
  holdExpiresAt?: string;
}

