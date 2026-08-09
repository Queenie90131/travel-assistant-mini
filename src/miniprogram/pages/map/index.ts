import { tripPackage } from '../../generated/trip-package';
import type { TripDay, TripNode } from '../../domain/trip/types';

const days = tripPackage.days as unknown as TripDay[];
const nodes = tripPackage.nodes as unknown as Record<string, TripNode>;
const modeLabels: Record<string, string> = { walk: '步行', train: 'JR', metro: '地铁', bus: '巴士', boat: '水上巴士', taxi: '出租车' };

function mapData(day: TripDay) {
  const route = day.variants.main.route;
  const markers = route.stops.map((nodeId, index) => ({
    id: index + 1,
    latitude: nodes[nodeId]?.location.latitude ?? 35.6762,
    longitude: nodes[nodeId]?.location.longitude ?? 139.6503,
    width: 30,
    height: 30,
  }));
  const points = route.stops.map((nodeId) => ({
    latitude: nodes[nodeId]?.location.latitude ?? 35.6762,
    longitude: nodes[nodeId]?.location.longitude ?? 139.6503,
  }));
  return {
    day,
    markers,
    polyline: [{ points, color: '#087F80', width: 5, dottedLine: true, arrowLine: true }],
    places: route.stops.map((nodeId, index) => ({ number: index + 1, title: nodes[nodeId]?.title ?? nodeId })),
    segments: route.segments.map((segment, index) => ({
      code: `S${index + 1}`,
      from: nodes[segment.fromNodeId]?.title ?? segment.fromNodeId,
      to: nodes[segment.toNodeId]?.title ?? segment.toNodeId,
      mode: modeLabels[segment.mode] ?? segment.mode,
      distance: segment.straightLineKm.toFixed(1),
      duration: `${segment.practicalMinutes.min}–${segment.practicalMinutes.max}`,
    })),
  };
}

const first = mapData(days[0] as TripDay);

Page({
  data: {
    dayTabs: days.map((day, index) => ({ id: day.id, label: `D${index + 1}` })),
    selectedDay: first.day.id,
    title: first.day.title,
    latitude: first.markers[0]?.latitude ?? 35.6762,
    longitude: first.markers[0]?.longitude ?? 139.6503,
    markers: first.markers,
    polyline: first.polyline,
    places: first.places,
    segments: first.segments,
  },
  onLoad(query: Record<string, string | undefined>) {
    const day = days.find((item) => item.id === query.day) ?? days[0];
    if (day) this.applyDay(day);
  },
  selectDay(event: WechatMiniprogram.TouchEvent) {
    const day = days.find((item) => item.id === event.currentTarget.dataset.id);
    if (day) this.applyDay(day);
  },
  applyDay(day: TripDay) {
    const next = mapData(day);
    this.setData({
      selectedDay: day.id, title: day.title,
      latitude: next.markers[0]?.latitude ?? 35.6762,
      longitude: next.markers[0]?.longitude ?? 139.6503,
      markers: next.markers, polyline: next.polyline, places: next.places, segments: next.segments,
    });
  },
});
