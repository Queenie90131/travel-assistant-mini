import { buildTripOverview } from '../../application/trip/build-trip-overview';
import { tripPackage } from '../../generated/trip-package';
import type { TripDay } from '../../domain/trip/types';

Page({
  data: {
    title: tripPackage.manifest.title,
    dateRange: `${tripPackage.manifest.startDate} — ${tripPackage.manifest.endDate}`,
    days: buildTripOverview(tripPackage.days as unknown as TripDay[]),
  },
  openDay(event: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/map/index?day=${event.currentTarget.dataset.id}` });
  },
});
