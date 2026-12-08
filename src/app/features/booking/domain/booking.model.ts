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
