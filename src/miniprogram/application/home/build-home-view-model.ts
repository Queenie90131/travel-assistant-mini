import type { LocationWeatherState, WeatherSnapshot } from '../../domain/location-weather/types';
import { mergeDayVariant } from '../../domain/trip/merge-variant';
import type { DayVariantId } from '../../domain/trip/recommend-variant';
import type { ReminderItem } from '../../domain/notes/types';
import type { TripDay } from '../../domain/trip/types';

export interface HomeViewModelInput {
  tripTitle: string;
  day: TripDay;
  selectedView: 'map' | 'timeline';
  selectedDay: string;
  locationWeather: LocationWeatherState;
  recommendedVariant: DayVariantId;
  selectedVariant: DayVariantId;
  reminders: ReminderItem[];
}

export interface HomeViewModel {
  tripTitle: string;
  titleBar: { locationLabel: string };
  weather?: WeatherSnapshot;
  retryLocationWeather: boolean;
  selectedView: 'map' | 'timeline';
  selectedDay: string;
  recommendedVariant: DayVariantId;
  selectedVariant: DayVariantId;
  day: { id: string; date: string; title: string; highlights: string[] };
  walking: TripDay['walking'];
  route: ReturnType<typeof mergeDayVariant>['route'];
  timeline: ReturnType<typeof mergeDayVariant>['timeline'];
  reminders: ReminderItem[];
}

export function buildHomeViewModel(input: HomeViewModelInput): HomeViewModel {
  const resolved = mergeDayVariant(input.day, input.selectedVariant);
  return {
    tripTitle: input.tripTitle,
    titleBar: { locationLabel: input.locationWeather.location.name },
    ...(input.locationWeather.status === 'ready' && input.locationWeather.weather
      ? { weather: input.locationWeather.weather }
      : {}),
    retryLocationWeather: input.locationWeather.canRetry,
    selectedView: input.selectedView,
    selectedDay: input.selectedDay,
    recommendedVariant: input.recommendedVariant,
    selectedVariant: input.selectedVariant,
    day: {
      id: input.day.id,
      date: input.day.date,
      title: input.day.title,
      highlights: input.day.highlights,
    },
    walking: input.day.walking,
    route: resolved.route,
    timeline: resolved.timeline,
    reminders: input.reminders,
  };
}
