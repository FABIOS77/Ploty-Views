import confetti from 'canvas-confetti';

export const triggerDopamineConfetti = (customColors?: readonly string[]) => {
  const colors = customColors && customColors.length > 0
    ? [...customColors]
    : ['#7477FF', '#F66554', '#F9CD61', '#FFFFFF'];

  confetti({
    particleCount: 75,
    spread: 70,
    origin: { y: 0.65 },
    colors,
    ticks: 220,
    gravity: 1.2,
    scalar: 1.1,
  });

  setTimeout(() => {
    confetti({
      particleCount: 45,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors,
    });
    confetti({
      particleCount: 45,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors,
    });
  }, 150);
};


export const triggerLevelUpCelebration = (customColors?: readonly string[]) => {
  const colors = customColors && customColors.length > 0
    ? [...customColors]
    : ['#F9CD61', '#7477FF', '#F66554', '#00F0FF', '#FFFFFF'];

  const end = Date.now() + 1500;

  const interval: any = setInterval(() => {
    if (Date.now() > end) {
      return clearInterval(interval);
    }

    confetti({
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      origin: { x: Math.random(), y: Math.random() - 0.2 },
      colors,
    });
  }, 200);
};

const DEFAULT_NODE_CLAIM_COLORS: readonly string[] = [
  '#F59E0B',
  '#FB923C',
  '#10B981',
  '#8B5CF6',
];

const clampUnitInterval = (value: number): number => {
  if (!Number.isFinite(value)) return 0.5;
  return Math.min(1, Math.max(0, value));
};

export const triggerNodeClaimBurst = (
  originX: number,
  originY: number,
  colors?: readonly string[],
): void => {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const x = clampUnitInterval(originX);
  const y = clampUnitInterval(originY);
  const resolvedColors =
    colors && colors.length > 0 ? [...colors] : [...DEFAULT_NODE_CLAIM_COLORS];

  confetti({
    particleCount: 38,
    spread: 68,
    startVelocity: 28,
    scalar: 0.85,
    ticks: 90,
    origin: { x, y },
    colors: resolvedColors,
    disableForReducedMotion: true,
  });
};
