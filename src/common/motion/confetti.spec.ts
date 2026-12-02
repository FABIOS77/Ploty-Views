import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import confetti from 'canvas-confetti';
import { triggerNodeClaimBurst } from './confetti';
import {
  LEAGUE_TIERS_LIST,
  resolveLeagueFromXp,
} from '../../components/ranking/CompetitiveLeaderboard';
import { AchievementTreeView } from '../../components/neuro/AchievementTreeView';
import { FocusTimerPanel } from '../../components/neuro/FocusTimerPanel';
import { GabaWellnessPanel } from '../../components/neuro/GabaWellnessPanel';
import { DailyQuestsPanel } from '../../components/neuro/DailyQuestsPanel';
import { ZenBreathingModal } from '../../components/neuro/ZenBreathingModal';
import { PodiumFireEffect } from '../../components/ranking/PodiumFireEffect';
import { NeuroHubPage } from '../../pages/neuro/NeuroHubPage';
import { RankingPage } from '../../pages/ranking/RankingPage';

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

describe('Phase 3 Neuro, Achievement Tree & Ranking verification', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    vi.clearAllMocks();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('triggers localized node claim burst with clamped coordinates and custom colors', () => {
    triggerNodeClaimBurst(1.5, -0.2, ['#F59E0B', '#FB923C']);

    expect(confetti).toHaveBeenCalledTimes(1);
    expect(confetti).toHaveBeenCalledWith(
      expect.objectContaining({
        particleCount: 38,
        spread: 68,
        startVelocity: 28,
        scalar: 0.85,
        ticks: 90,
        origin: { x: 1, y: 0 },
        colors: ['#F59E0B', '#FB923C'],
        disableForReducedMotion: true,
      }),
    );
  });

  it('falls back safely to center origin for non-finite coordinates', () => {
    triggerNodeClaimBurst(Number.NaN, Number.POSITIVE_INFINITY);

    expect(confetti).toHaveBeenCalledTimes(1);
    expect(confetti).toHaveBeenCalledWith(
      expect.objectContaining({
        origin: { x: 0.5, y: 0.5 },
      }),
    );
  });

  it('respects prefers-reduced-motion and skips confetti burst', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    triggerNodeClaimBurst(0.5, 0.5);
    expect(confetti).not.toHaveBeenCalled();
  });

  it('resolves all 5 competitive league tiers deterministically from XP', () => {
    expect(LEAGUE_TIERS_LIST.map((item) => item.tier)).toEqual([
      'BRONZE',
      'SILVER',
      'GOLD',
      'DIAMOND',
      'LEGEND',
    ]);
    expect(resolveLeagueFromXp(0)).toBe('BRONZE');
    expect(resolveLeagueFromXp(149)).toBe('BRONZE');
    expect(resolveLeagueFromXp(150)).toBe('SILVER');
    expect(resolveLeagueFromXp(450)).toBe('GOLD');
    expect(resolveLeagueFromXp(900)).toBe('DIAMOND');
    expect(resolveLeagueFromXp(1500)).toBe('LEGEND');
  });

  it('exports all Phase 3 Neuro-Hub, Achievement Tree and Ranking components cleanly', () => {
    expect(typeof AchievementTreeView).toBe('function');
    expect(typeof FocusTimerPanel).toBe('function');
    expect(typeof GabaWellnessPanel).toBe('function');
    expect(typeof DailyQuestsPanel).toBe('function');
    expect(typeof ZenBreathingModal).toBe('function');
    expect(typeof PodiumFireEffect).toBe('function');
    expect(typeof NeuroHubPage).toBe('function');
    expect(typeof RankingPage).toBe('function');
  });
});
