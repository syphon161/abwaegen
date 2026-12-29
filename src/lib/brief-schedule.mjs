// Update-Zeiten des Daily Brief in deutscher Ortszeit (Europe/Berlin).
// Cloudflare Cron Trigger laufen in UTC. Der Worker filtert deshalb im
// scheduled()-Handler anhand von event.scheduledTime auf diese Zielzeiten.
// So bleibt der Zeitplan auch bei Sommer-/Winterzeit exakt und läuft je Slot
// genau einmal (siehe wrangler.toml und scripts/check-worker-cron.mjs).
export const BERLIN_UPDATE_SLOTS = [
  { hour: 0, minute: 0 },
  { hour: 9, minute: 0 },
  { hour: 12, minute: 0 },
  { hour: 15, minute: 0 },
  { hour: 18, minute: 0 },
  { hour: 21, minute: 0 },
];

export const BERLIN_UPDATE_HOURS = BERLIN_UPDATE_SLOTS.map((slot) => slot.hour);

const BERLIN_CLOCK_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// Liefert Datum (YYYY-MM-DD) und Uhrzeit (Stunde/Minute) in deutscher Ortszeit.
export function berlinClock(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = BERLIN_CLOCK_FMT.formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const hour = Number(get('hour'));
  const minute = Number(get('minute'));
  if (!year || !month || !day || !Number.isInteger(hour) || !Number.isInteger(minute)) return null;
  const label = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return { date: `${year}-${month}-${day}`, hour, minute, label };
}

// true, wenn der Zeitpunkt in deutscher Ortszeit auf einen Update-Slot fällt.
export function isBriefUpdateSlot(value = new Date(), slots = BERLIN_UPDATE_SLOTS) {
  const clock = berlinClock(value);
  if (!clock) return false;
  return slots.some((slot) => slot.hour === clock.hour && (slot.minute ?? 0) === clock.minute);
}
