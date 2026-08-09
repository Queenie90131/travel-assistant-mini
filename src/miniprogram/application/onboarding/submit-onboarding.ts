import type { ProfileRepository } from '../profile/profile-repository';

export interface OnboardingNavigator {
  navigate(route: string): void;
}

export function submitOnboarding(
  rawName: string,
  profile: ProfileRepository,
  navigator: OnboardingNavigator,
  now: () => string,
): void {
  profile.save({
    displayName: rawName.trim() || '旅行者',
    updatedAt: now(),
  });
  navigator.navigate('/pages/welcome/index');
}
