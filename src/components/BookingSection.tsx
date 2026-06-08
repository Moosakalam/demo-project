import { useEffect, useMemo, useState } from 'react';
import { bookingService } from '../lib/bookingService';
import type { BookingRequest, BookingSuccess, Slot } from '../types/booking';

type FormState = Omit<BookingRequest, 'slotId'>;

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  phone: '',
  issue: '',
};

function formatDayLabel(iso: string) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(iso));
}

function formatTimeRange(start: string, end: string) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(start)) + ' - ' + new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(end));
}

function groupSlots(slots: Slot[]) {
  return slots.reduce<Record<string, Slot[]>>((acc, slot) => {
    const key = slot.startTime.slice(0, 10);
    acc[key] ??= [];
    acc[key].push(slot);
    return acc;
  }, {});
}

export function BookingSection() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<BookingSuccess | null>(null);

  async function refreshSlots() {
    try {
      const nextSlots = await bookingService.listSlots();
      setSlots(nextSlots);
      setSelectedSlotId((current) => {
        if (!current) {
          return current;
        }

        const selected = nextSlots.find((slot) => slot.id === current);
        return selected && !selected.isBooked ? current : '';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load slots right now.');
    } finally {
      setLoadingSlots(false);
    }
  }

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      void refreshSlots();
    }, 0);

    const unsubscribe = bookingService.subscribeToSlots(() => {
      void refreshSlots();
    });

    return () => {
      window.clearTimeout(loadTimer);
      unsubscribe();
    };
  }, []);

  const groupedSlots = useMemo(() => groupSlots(slots), [slots]);
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId) ?? null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess(null);
    setSubmitting(true);

    try {
      const result = await bookingService.bookSlot({
        slotId: selectedSlotId,
        ...form,
      });

      setSuccess(result);
      setForm(INITIAL_FORM);
      setSelectedSlotId('');
      await refreshSlots();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-[0_30px_90px_rgba(15,23,42,0.08)] backdrop-blur xl:p-8">
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sky-300 to-transparent" />
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-3 inline-flex rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-sky-700">
            Booking console
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
            Live repair appointment booking
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Pick a slot, collect customer details, and block the time instantly. In demo mode it works locally; with Supabase keys it upgrades to shared real-time booking.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <span className="font-semibold text-slate-950">Mode:</span>{' '}
          {bookingService.getMode() === 'supabase' ? 'Supabase realtime' : 'Local demo'}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-950">Available slots</h3>
            <p className="text-sm text-slate-500">
              {loadingSlots ? 'Refreshing availability...' : `${slots.filter((slot) => !slot.isBooked).length} open`}
            </p>
          </div>

          <div className="space-y-4">
            {Object.entries(groupedSlots).map(([day, daySlots]) => (
              <div key={day} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {formatDayLabel(day)}
                  </h4>
                  <span className="text-xs text-slate-400">{daySlots.length} slots</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {daySlots.map((slot) => {
                    const isSelected = selectedSlotId === slot.id;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          slot.isBooked
                            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                            : isSelected
                              ? 'border-sky-500 bg-sky-600 text-white shadow-lg shadow-sky-600/20'
                              : 'border-slate-200 bg-white text-slate-800 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-base font-semibold">
                            {formatTimeRange(slot.startTime, slot.endTime)}
                          </span>
                          <span className={`text-xs font-semibold uppercase tracking-[0.18em] ${slot.isBooked ? 'text-slate-400' : isSelected ? 'text-sky-100' : 'text-emerald-600'}`}>
                            {slot.isBooked ? 'Taken' : 'Open'}
                          </span>
                        </div>
                        <p className={`mt-2 text-sm ${slot.isBooked ? 'text-slate-400' : isSelected ? 'text-sky-100' : 'text-slate-500'}`}>
                          {slot.serviceLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.5rem] bg-[radial-gradient(circle_at_top,#0f172a,#020617)] p-[1px]">
          <div className="h-full rounded-[calc(1.5rem-1px)] bg-slate-950 p-6 text-white">
            <div className="mb-6">
              <h3 className="text-2xl font-semibold">Confirm booking</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                This form is ready for customer details, admin notifications, and conflict-safe slot booking through the Supabase function.
              </p>
            </div>

            <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Selected slot</p>
              <p className="mt-2 text-lg font-semibold">
                {selectedSlot ? formatDayLabel(selectedSlot.startTime) : 'Choose an appointment'}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                {selectedSlot ? formatTimeRange(selectedSlot.startTime, selectedSlot.endTime) : 'Live availability updates will clear this automatically if someone else takes it.'}
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Customer name</span>
                <input
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
                  placeholder="Mohammed Ali"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Email address</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
                  placeholder="customer@example.com"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Phone number</span>
                <input
                  value={form.phone}
                  onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
                  placeholder="+91 89190 76275"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Issue details</span>
                <textarea
                  value={form.issue}
                  onChange={(event) => setForm((current) => ({ ...current, issue: event.target.value }))}
                  className="min-h-28 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
                  placeholder="iPhone 13 battery drains in two hours and heats while charging"
                />
              </label>

              {error ? <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}
              {success ? (
                <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                  Booking confirmed. Reference: <span className="font-semibold">{success.bookingId}</span>
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting || !selectedSlotId}
                className="w-full rounded-2xl bg-sky-500 px-4 py-3 text-base font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                {submitting ? 'Booking slot...' : 'Book appointment'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
