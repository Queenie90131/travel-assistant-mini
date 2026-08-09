import type { DayVariant, TripDay } from './types';

export function mergeDayVariant(day: TripDay, variantId: keyof TripDay['variants']): DayVariant {
  const main = day.variants.main;
  if (variantId === 'main') return main;

  const variant = day.variants[variantId];
  if (!variant) return main;

  const replacementIds = new Set(variant.replacedEntryIds ?? []);
  const mainIds = new Set(main.timeline.map((entry) => entry.id));
  for (const replacementId of replacementIds) {
    if (!mainIds.has(replacementId)) {
      throw new Error(`VARIANT_REPLACEMENT_INVALID: ${replacementId}`);
    }
  }

  const timeline = [
    ...main.timeline.filter((entry) => !replacementIds.has(entry.id)),
    ...variant.timeline,
  ];
  const usesInheritedRoute = variant.route.stops.length === 0 && variant.route.segments.length === 0;

  return {
    ...variant,
    timeline,
    route: usesInheritedRoute ? main.route : variant.route,
  };
}
