import { describe, expect, it } from 'vitest';

import { launchFixtureApp } from '../helpers/fixture-app';

describe('offline-capable journey fixture', () => {
  it('models the agreed core journey without a backend', async () => {
    const app = await launchFixtureApp();
    await app.onboarding.enterName('小鹿');
    await app.location.fail();
    expect(app.home.locationLabel()).toBe('东京');
    expect(app.home.weatherVisible()).toBe(false);
    await app.home.retryWeatherWith('rain');
    expect(app.home.recommendedVariant()).toBe('rain');
    await app.home.openTimeline();
    await app.home.openNode('garden');
    await app.detail.saveNote('带水');
    await app.detail.back();
    expect(app.home.userNotes()).toContain('带水');
    await app.goOffline();
    expect(app.home.currentDayText()).toContain('花园与海风');
  });
});
