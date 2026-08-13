export function resolveCapsuleRightInset(windowWidth: number, capsuleLeft: number, gap = 8): number {
  if (!Number.isFinite(windowWidth) || !Number.isFinite(capsuleLeft) || windowWidth <= 0 || capsuleLeft < 0) return 0;
  return Math.max(0, Math.ceil(windowWidth - capsuleLeft + gap));
}
