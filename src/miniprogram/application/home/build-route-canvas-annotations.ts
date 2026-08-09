import type { RoutePlan, TripNode } from '../../domain/trip/types';

export interface RouteCanvasAnnotations {
  pins: Array<{ number: number; nodeId: string; x: number; y: number }>;
  segments: Array<{ code: string; x: number; y: number; length: number; angle: number; counterAngle: number }>;
}

export function buildRouteCanvasAnnotations(
  route: RoutePlan,
  nodes: Record<string, TripNode>,
): RouteCanvasAnnotations {
  const locations = route.stops
    .map((nodeId) => ({ nodeId, location: nodes[nodeId]?.location }))
    .filter((item): item is { nodeId: string; location: TripNode['location'] } => Boolean(item.location));
  const latitudes = locations.map((item) => item.location.latitude);
  const longitudes = locations.map((item) => item.location.longitude);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const latitudeSpan = maxLatitude - minLatitude || 1;
  const longitudeSpan = maxLongitude - minLongitude || 1;

  const pins = locations.map((item, index) => ({
    number: index + 1,
    nodeId: item.nodeId,
    x: Number((10 + ((item.location.longitude - minLongitude) / longitudeSpan) * 78).toFixed(2)),
    y: Number((12 + ((maxLatitude - item.location.latitude) / latitudeSpan) * 66).toFixed(2)),
  }));
  const pinsByNodeId = new Map(pins.map((pin) => [pin.nodeId, pin]));
  const segments = route.segments.flatMap((segment, index) => {
    const from = pinsByNodeId.get(segment.fromNodeId);
    const to = pinsByNodeId.get(segment.toNodeId);
    if (!from || !to) return [];
    const deltaX = to.x - from.x;
    const deltaY = to.y - from.y;
    const angle = Number((Math.atan2(deltaY, deltaX) * 180 / Math.PI).toFixed(2));
    return [{
      code: `S${index + 1}`,
      x: from.x,
      y: from.y,
      length: Number(Math.hypot(deltaX, deltaY).toFixed(2)),
      angle,
      counterAngle: -angle,
    }];
  });
  return { pins, segments };
}
