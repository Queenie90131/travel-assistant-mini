import { describe, expect, it } from 'vitest';

import { recommendVariant } from '../../src/miniprogram/domain/trip/recommend-variant';
import type { WeatherSnapshot } from '../../src/miniprogram/domain/location-weather/types';

const policy = { heatThresholdC: 33, rainConditions: ['rain', 'heavy-rain'] };

function makeWeather(partial: Partial<WeatherSnapshot>): WeatherSnapshot {
  return {
    condition: 'unknown', locationId: 'tokyo', observedAt: '2026-08-06T12:00:00+09:00', ...partial,
  };
}

describe('weather recommendation', () => {
  it.each([
    [{ condition: 'heavy-rain', temperatureC: 27 }, 'rain'],
    [{ condition: 'clear', temperatureC: 35 }, 'heat'],
    [{ condition: 'clear', temperatureC: 26 }, 'main'],
    [{ condition: 'unknown' }, 'main'],
  ] as const)('maps weather to a safe plan variant', (partial, expected) => {
    expect(recommendVariant(makeWeather(partial), policy)).toBe(expected);
  });

  it('prioritizes rain over heat when both rules match', () => {
    expect(recommendVariant(makeWeather({ condition: 'rain', temperatureC: 36 }), policy)).toBe('rain');
  });
});
