Component({
  properties: { reminders: { type: Array, value: [] } },
  methods: {
    edit(event: WechatMiniprogram.TouchEvent) { this.triggerEvent('edit-note', { id: event.currentTarget.dataset.id }); },
    remove(event: WechatMiniprogram.TouchEvent) { this.triggerEvent('delete-note', { id: event.currentTarget.dataset.id }); },
  },
});
