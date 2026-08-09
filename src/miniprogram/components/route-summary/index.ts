Component({
  properties: {
    pins: { type: Array, value: [] },
    segments: { type: Array, value: [] },
    places: { type: Array, value: [] },
    routeRows: { type: Array, value: [] },
  },
  methods: {
    openNode(event: WechatMiniprogram.TouchEvent) {
      this.triggerEvent('open-node', { nodeId: event.currentTarget.dataset.nodeId });
    },
  },
});
