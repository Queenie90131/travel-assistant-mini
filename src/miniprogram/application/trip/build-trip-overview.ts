import type { TripDay } from '../../domain/trip/types';

export interface TripOverviewDay {
  id: string;
  date: string;
  title: string;
  distanceKm: number;
  estimatedSteps: number;
  highlights: string[];
}

export function buildTripOverview(days: TripDay[]): TripOverviewDay[] {
  return days.map((day) => ({
    id: day.id,
    date: day.date,
    title: day.title,
    distanceKm: day.walking.distanceKm,
    estimatedSteps: day.walking.estimatedSteps,
    highlights: day.highlights,
  }));
}
