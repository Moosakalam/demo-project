export type Slot = {
  id: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  serviceLabel: string;
};

export type BookingRequest = {
  slotId: string;
  name: string;
  email: string;
  phone: string;
  issue: string;
};

export type BookingSuccess = {
  bookingId: string;
  slot: Slot;
};

export type BookingServiceMode = 'demo' | 'supabase';
