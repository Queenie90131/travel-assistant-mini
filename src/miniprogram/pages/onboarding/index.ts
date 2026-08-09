import { submitOnboarding } from '../../application/onboarding/submit-onboarding';
import { ProfileRepository } from '../../application/profile/profile-repository';
import { WechatStorage } from '../../adapters/wechat/wechat-storage';
import { tripPackage } from '../../generated/trip-package';
import type { TripDay, TripNode } from '../../domain/trip/types';

const tripDays = tripPackage.days as unknown as TripDay[];
const tripNodes = tripPackage.nodes as unknown as Record<string, TripNode>;
const pinPositions = ['one', 'two', 'three'];

function compactLabel(title: string): string {
  return title.length > 8 ? `${title.slice(0, 8)}…` : title;
}

const mapPins = tripDays.slice(0, 3).map((day, index) => {
  const stops = day.variants.main.route.stops;
  const nodeId = stops.find((id) => tripNodes[id] && !['accommodation', 'transport'].includes(tripNodes[id].kind)) ?? stops[0];
  const title = nodeId && tripNodes[nodeId] ? tripNodes[nodeId].title : `D${index + 1}`;
  return { id: day.id, label: compactLabel(title), position: pinPositions[index] };
});

const firstHighlight = tripDays[0]?.highlights[0] ?? '慢慢出发';
const lastDay = tripDays[tripDays.length - 1];
const lastHighlight = lastDay?.highlights[lastDay.highlights.length - 1] ?? '好好收尾';

Page({
  data: {
    name: '',
    submitting: false,
    mapPins,
    postcards: [firstHighlight, lastHighlight],
    tripStamp: `${tripPackage.manifest.startDate.slice(5).replace('-', '.')}—${tripPackage.manifest.endDate.slice(5).replace('-', '.')}`,
    introTitle: '这趟旅程，\n已经有人替你想好了',
    introBody: `${tripDays.length} 天不赶路。地图看方向，时间轴看安排，剩下的只管出发。`,
  },

  onNameInput(event: WechatMiniprogram.Input) {
    this.setData({ name: event.detail.value });
  },

  onEnter() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });
    const profile = new ProfileRepository(new WechatStorage(wx));
    submitOnboarding(
      this.data.name,
      profile,
      { navigate: (route) => wx.navigateTo({ url: route }) },
      () => new Date().toISOString(),
    );
  },
});
