Component({
  properties: { entries: { type: Array, value: [] } },
  methods: {
    openNode(event: WechatMiniprogram.CustomEvent<{ nodeId: string }>) {
      this.triggerEvent('open-node', event.detail);
    },
  },
});
