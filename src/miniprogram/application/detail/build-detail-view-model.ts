import type {
  MediaAsset,
  OperationalSchedule,
  PhotographyCard,
  RichBlock,
  SourceRef,
  TripNode,
} from '../../domain/trip/types';

const timeLabels: Record<TripNode['kind'], string> = {
  accommodation: '入住 / 退房',
  food: '营业时间',
  transport: '班次 / 出发',
  attraction: '开放时间',
  activity: '活动时间',
};

const walkInLabels = {
  yes: '可直接到店',
  limited: '可 Walk-in，但热门时段可能满位',
  no: '不接受 Walk-in',
  unknown: '暂未确认；出发前复核',
} as const;

const bookingLabels = {
  required: '必须提前预约',
  recommended: '建议提前预约',
  'not-needed': '无需提前预约',
  unknown: '暂未确认；出发前复核',
} as const;

function scheduleSummary(schedule?: OperationalSchedule): string {
  if (!schedule) return '暂未确认；缺少稳定班次；下一步出发前查官网';
  if (schedule.status === 'unknown') return schedule.reason;
  return schedule.weekly
    .map((slot) => `${slot.opensAt}–${slot.closesAt}${slot.lastEntryAt ? `（最晚入场 ${slot.lastEntryAt}）` : ''}`)
    .join('；');
}

function timeSummary(node: TripNode): string {
  switch (node.kind) {
    case 'accommodation':
      return `${node.checkInAt ?? '待确认'} / ${node.checkOutAt ?? '待确认'}`;
    case 'food':
    case 'attraction':
    case 'activity':
      return scheduleSummary(node.operationalSchedule);
    case 'transport':
      return node.departureAt ?? scheduleSummary(node.serviceSchedule);
  }
}

export interface ExecutionFact {
  label: string;
  value: string;
}

function executionFacts(node: TripNode): ExecutionFact[] {
  switch (node.kind) {
    case 'accommodation':
      return [
        { label: '入住 / 退房', value: `${node.checkInAt} / ${node.checkOutAt}` },
        { label: '行李与前台', value: node.luggageNotes ?? '到店向前台确认寄存安排' },
      ];
    case 'food':
      return [
        { label: '营业时间', value: scheduleSummary(node.operationalSchedule) },
        {
          label: '预约 / Walk-in',
          value: `${node.reservation.required ? '需要预约' : '预约非强制'}；${walkInLabels[node.reservation.walkIn]}`,
        },
        { label: '招牌食物', value: node.signatureItems.join('；') || '以当日菜单为准' },
        { label: '预算', value: `约 ¥${node.budgetYen.min.toLocaleString()}–¥${node.budgetYen.max.toLocaleString()} / 人` },
        { label: 'Visa 支付', value: node.visaAccepted === 'yes' ? '支持' : node.visaAccepted === 'no' ? '不支持' : '暂未确认，带实体卡与现金' },
      ];
    case 'transport':
      return [
        { label: '上车点', value: `${node.boardingPoint.name}｜${node.boardingPoint.address}` },
        { label: '下车点', value: `${node.alightingPoint.name}｜${node.alightingPoint.address}` },
        { label: '班次', value: scheduleSummary(node.serviceSchedule) },
        { label: '错过 / 停运', value: node.fallbackText },
      ];
    case 'attraction':
      return [
        { label: '开放时间', value: scheduleSummary(node.operationalSchedule) },
        {
          label: '门票',
          value: node.admission.required
            ? `需要门票${node.admission.priceYen ? `，约 ¥${node.admission.priceYen.toLocaleString()}` : ''}`
            : '免费 / 无需门票',
        },
        { label: '预约', value: bookingLabels[node.admission.advanceBooking] },
        { label: '建议停留', value: `约 ${node.suggestedDurationMinutes} 分钟` },
      ];
    case 'activity':
      return [
        { label: '活动时间', value: scheduleSummary(node.operationalSchedule) },
        { label: '预约', value: bookingLabels[node.booking] },
        ...(node.checkInMinutesBefore ? [{ label: '提前到场', value: `提前 ${node.checkInMinutesBefore} 分钟` }] : []),
        ...(node.weatherDependency ? [{ label: '天气影响', value: node.weatherDependency }] : []),
      ];
  }
}

export interface DetailPhotography extends PhotographyCard {
  referenceMedia?: MediaAsset;
}

export interface DetailViewModel {
  id: string;
  kind: TripNode['kind'];
  title: string;
  notice?: RichBlock;
  heroes: TripNode['heroMedia'];
  summary: RichBlock[];
  audio?: TripNode['audio'];
  facts: { timeLabel: string; timeSummary: string; verifiedAt: string };
  executionFacts: ExecutionFact[];
  photography?: DetailPhotography;
  sources: SourceRef[];
  actions: {
    locationName: string;
    englishAddress: string;
    googleMapsUrl: string;
    latitude: number;
    longitude: number;
  };
}

export function buildDetailViewModel(node: TripNode): DetailViewModel {
  const query = encodeURIComponent(`${node.location.name}, ${node.location.address}`);
  const referenceMedia = node.photography
    ? node.heroMedia.find((media) => media.id === node.photography?.referenceMediaId) ?? node.heroMedia[0]
    : undefined;
  const photography = node.photography
    ? { ...node.photography, ...(referenceMedia ? { referenceMedia } : {}) }
    : undefined;
  return {
    id: node.id,
    kind: node.kind,
    title: node.title,
    ...(node.notice ? { notice: node.notice } : {}),
    heroes: node.heroMedia,
    summary: node.summary,
    ...(node.audio ? { audio: node.audio } : {}),
    facts: {
      timeLabel: timeLabels[node.kind],
      timeSummary: timeSummary(node),
      verifiedAt: node.verifiedAt,
    },
    executionFacts: executionFacts(node),
    ...(photography ? { photography } : {}),
    sources: node.sourceRefs,
    actions: {
      locationName: node.location.name,
      englishAddress: node.location.address,
      googleMapsUrl: node.location.googleMapsUrl ?? `https://www.google.com/maps/search/?api=1&query=${query}`,
      latitude: node.location.latitude,
      longitude: node.location.longitude,
    },
  };
}
