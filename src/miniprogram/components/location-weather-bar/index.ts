Component({
  properties: {
    location: { type: String, value: '定位中' },
    weatherLabel: { type: String, value: '' },
    canRetry: { type: Boolean, value: false },
  },
  methods: {
    selectLocation() { this.triggerEvent('select-location'); },
    retry() { this.triggerEvent('retry-weather'); },
  },
});
