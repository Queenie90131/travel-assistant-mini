import { buildSearchIndex } from '../../domain/search/build-index';
import { queryIndex } from '../../domain/search/query-index';
import { tripPackage } from '../../generated/trip-package';
import type { TripNode } from '../../domain/trip/types';

const nodes = tripPackage.nodes as unknown as Record<string, TripNode>;
const index = buildSearchIndex(Object.values(nodes).map((node) => ({
  id: node.id,
  title: node.title,
  aliases: [node.location.name],
  region: node.location.city,
  tags: [node.kind],
  body: node.summary.map((block) => block.type === 'paragraph' ? block.text : '').join(' '),
})));

Page({
  data: { query: '', results: [] as Array<{ id: string; title: string; region?: string }> },
  search(event: WechatMiniprogram.Input) {
    const query = event.detail.value;
    this.setData({ query, results: queryIndex(index, query) });
  },
  openResult(event: WechatMiniprogram.TouchEvent) {
    wx.navigateTo({ url: `/pages/detail/index?id=${event.currentTarget.dataset.id}` });
  },
});
