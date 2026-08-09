import type { WeatherSnapshot } from '../location-weather/types';
import type { WeatherPolicy } from './types';

export type DayVariantId = 'main' | 'heat' | 'rain';

export function recommendVariant(
  weather: WeatherSnapshot,
  policy: WeatherPolicy,
): DayVariantId {
  if (policy.rainConditions.includes(weather.condition)) return 'rain';
  if (typeof weather.temperatureC === 'number' && weather.temperatureC >= policy.heatThresholdC) return 'heat';
  return 'main';
}
