Component({
  properties: { entry: { type: Object, value: {} } },
  methods: {
    openNode() {
      const entry = this.data.entry as { nodeId?: string };
      this.triggerEvent('open-node', { nodeId: entry.nodeId });
    },
  },
});
