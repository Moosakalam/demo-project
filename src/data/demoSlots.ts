import type { Slot } from '../types/booking';

const SLOT_HOURS = [10, 11, 12, 14, 15, 16, 17];
const SERVICE_LABELS = [
  'Screen replacement',
  'Battery replacement',
  'Water damage diagnosis',
  'Charging port repair',
  'Speaker and mic repair',
];

function buildIso(date: Date, hour: number) {
  const next = new Date(date);
  next.setHours(hour, 0, 0, 0);
  return next.toISOString();
}

export function createDemoSlots(): Slot[] {
  const today = new Date();
  const slots: Slot[] = [];
  let dayOffset = 0;

  while (slots.length < 28) {
    const date = new Date(today);
    date.setDate(today.getDate() + dayOffset);
    dayOffset += 1;

    const day = date.getDay();
    if (day === 0) {
      continue;
    }

    SLOT_HOURS.forEach((hour, index) => {
      const startTime = buildIso(date, hour);
      const endTime = buildIso(date, hour + 1);

      slots.push({
        id: `demo-${date.toISOString().slice(0, 10)}-${hour}`,
        startTime,
        endTime,
        isBooked: false,
        serviceLabel: SERVICE_LABELS[index % SERVICE_LABELS.length],
      });
    });
  }

  return slots.slice(0, 28);
}
