export interface ThemePack {
  id: string;
  schemaVersion: '1.0.0';
  tokens: {
    color: Record<string, string>;
    typography: Record<string, string | number>;
    spacing: Record<string, number>;
    radius: Record<string, number>;
    elevation: Record<string, string>;
    motion: Record<string, number | string>;
  };
  assets: {
    onboardingMap?: string;
    illustrations?: Record<string, string>;
    icons?: Record<string, string>;
  };
  componentVariants: Record<string, string>;
}
