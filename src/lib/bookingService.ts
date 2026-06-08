import {
  FunctionsHttpError,
  createClient,
  type RealtimeChannel,
  type SupabaseClient,
} from '@supabase/supabase-js';
import { createDemoSlots } from '../data/demoSlots';
import type { BookingRequest, BookingServiceMode, BookingSuccess, Slot } from '../types/booking';

type SlotRow = {
  id: string;
  start_time: string;
  end_time: string;
  is_booked: boolean;
  service_label: string;
};

type BookingFunctionResponse = {
  bookingId: string;
  slot: SlotRow;
};

const DEMO_STORAGE_KEY = 'aegis-booking-demo-slots';
const DEMO_CHANNEL_NAME = 'aegis-booking-demo';

function mapSlotRow(row: SlotRow): Slot {
  return {
    id: row.id,
    startTime: row.start_time,
    endTime: row.end_time,
    isBooked: row.is_booked,
    serviceLabel: row.service_label,
  };
}

function normalizePhone(phone: string) {
  return phone.replace(/\s+/g, '').trim();
}

async function extractFunctionErrorMessage(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    try {
      const payload = await error.context.json();
      if (payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string') {
        return payload.error;
      }
    } catch {
      try {
        const text = await error.context.text();
        if (text.trim()) {
          return text;
        }
      } catch {
        return error.message;
      }
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Booking failed. Please try again.';
}

class BookingService {
  private supabase: SupabaseClient | null = null;
  private mode: BookingServiceMode = 'demo';
  private demoChannel: BroadcastChannel | null = null;

  constructor() {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (url && anonKey) {
      this.supabase = createClient(url, anonKey, {
        auth: { persistSession: false },
      });
      this.mode = 'supabase';
    }

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.demoChannel = new BroadcastChannel(DEMO_CHANNEL_NAME);
    }
  }

  getMode(): BookingServiceMode {
    return this.mode;
  }

  async listSlots(): Promise<Slot[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('slots')
        .select('id,start_time,end_time,is_booked,service_label')
        .gte('start_time', new Date().toISOString())
        .order('start_time', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map(mapSlotRow);
    }

    return this.readDemoSlots();
  }

  async bookSlot(request: BookingRequest): Promise<BookingSuccess> {
    if (!request.slotId) {
      throw new Error('Please choose a slot before booking.');
    }

    if (!request.name.trim()) {
      throw new Error('Please enter your full name.');
    }

    if (!request.email.trim()) {
      throw new Error('Please enter your email address.');
    }

    if (!normalizePhone(request.phone)) {
      throw new Error('Please enter your phone number.');
    }

    if (this.supabase) {
      const { data, error } = await this.supabase.functions.invoke<BookingFunctionResponse>('book-slot', {
        body: {
          slotId: request.slotId,
          name: request.name.trim(),
          email: request.email.trim(),
          phone: normalizePhone(request.phone),
          issue: request.issue.trim(),
        },
      });

      if (error) {
        throw new Error(await extractFunctionErrorMessage(error));
      }

      if (!data?.slot) {
        throw new Error('Booking completed but the response was incomplete.');
      }

      return {
        bookingId: data.bookingId,
        slot: mapSlotRow(data.slot),
      };
    }

    const slots = this.readDemoSlots();
    const slot = slots.find((item) => item.id === request.slotId);

    if (!slot) {
      throw new Error('That slot no longer exists.');
    }

    if (slot.isBooked) {
      throw new Error('That slot was just taken. Please pick another one.');
    }

    const nextSlots = slots.map((item) =>
      item.id === request.slotId ? { ...item, isBooked: true } : item,
    );

    this.writeDemoSlots(nextSlots);

    return {
      bookingId: `demo-${Date.now()}`,
      slot: { ...slot, isBooked: true },
    };
  }

  subscribeToSlots(onChange: () => void): () => void {
    if (this.supabase) {
      const channel: RealtimeChannel = this.supabase
        .channel('slots-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'slots' }, () => onChange())
        .subscribe();

      return () => {
        void this.supabase?.removeChannel(channel);
      };
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === DEMO_STORAGE_KEY) {
        onChange();
      }
    };

    const onBroadcast = () => onChange();

    window.addEventListener('storage', onStorage);
    this.demoChannel?.addEventListener('message', onBroadcast);

    return () => {
      window.removeEventListener('storage', onStorage);
      this.demoChannel?.removeEventListener('message', onBroadcast);
    };
  }

  private readDemoSlots(): Slot[] {
    const stored = window.localStorage.getItem(DEMO_STORAGE_KEY);

    if (!stored) {
      const seeded = createDemoSlots();
      this.writeDemoSlots(seeded);
      return seeded;
    }

    try {
      const parsed = JSON.parse(stored) as Slot[];
      return parsed;
    } catch {
      const seeded = createDemoSlots();
      this.writeDemoSlots(seeded);
      return seeded;
    }
  }

  private writeDemoSlots(slots: Slot[]) {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(slots));
    this.demoChannel?.postMessage({ type: 'slots-updated' });
  }
}

export const bookingService = new BookingService();
