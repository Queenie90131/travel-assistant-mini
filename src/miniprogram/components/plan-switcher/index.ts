Component({
  properties: { selected: { type: String, value: 'map' } },
  methods: {
    select(event: WechatMiniprogram.TouchEvent) {
      this.triggerEvent('select-view', { view: event.currentTarget.dataset.view });
    },
  },
});
