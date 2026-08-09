Component({
  properties: { available: { type: Boolean, value: false }, status: { type: String, value: 'closed' } },
  methods: {
    play() { this.triggerEvent('play'); },
    close() { this.triggerEvent('close'); },
  },
});
