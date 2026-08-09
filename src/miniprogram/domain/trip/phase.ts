export type TripPhase = 'pre-trip' | 'in-trip' | 'post-trip';

interface TripDateBoundary {
  timezone: string;
  startDate: string;
  endDate: string;
}

function dateInTimezone(now: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function getTripPhase(nowUtc: Date, manifest: TripDateBoundary): TripPhase {
  const localDate = dateInTimezone(nowUtc, manifest.timezone);
  if (localDate < manifest.startDate) return 'pre-trip';
  if (localDate > manifest.endDate) return 'post-trip';
  return 'in-trip';
}
