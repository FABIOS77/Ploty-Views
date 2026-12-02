import { describe, it, expect } from 'vitest';
import gamificationReducer, {
  queueRewardNotification,
  dismissRewardNotification,
  clearAllRewardNotifications,
  setPreviewTheme,
  clearPreviewTheme,
  setLeaderboardPeriod,
  fetchLeaderboard,
  type GamificationState,
  type CatalogItem,
} from './gamificationSlice';

describe('Gamification Redux Slice (gamificationSlice.ts)', () => {
  const initialTestState: GamificationState = {
    catalog: [],
    leaderboard: [],
    leaderboardPeriod: 'all',
    myStanding: null,
    equippedTheme: null,
    equippedMedal: null,
    equippedFrame: null,
    equippedTitle: null,
    previewTheme: null,
    rewardQueue: [],
    loading: false,
    actionLoading: false,
    error: null,
  };

  it('queues a floating dopamine reward notification', () => {
    const state = gamificationReducer(
      initialTestState,
      queueRewardNotification({
        title: 'Complete 5 Tasks in a Row',
        xp: 150,
        coins: 80,
        leveledUp: true,
        newLevel: 3,
        medalName: 'Streak Master',
      }),
    );
    expect(state.rewardQueue.length).toBe(1);
    expect(state.rewardQueue[0].title).toBe('Complete 5 Tasks in a Row');
    expect(state.rewardQueue[0].xp).toBe(150);
    expect(state.rewardQueue[0].leveledUp).toBe(true);
    expect(state.rewardQueue[0].id).toBeDefined();
  });

  it('dismisses a notification by id', () => {
    const stateWithItem: GamificationState = {
      ...initialTestState,
      rewardQueue: [
        {
          id: 'reward-123',
          title: 'Daily Streak',
          xp: 20,
          coins: 10,
          createdAt: Date.now(),
        },
      ],
    };

    const state = gamificationReducer(
      stateWithItem,
      dismissRewardNotification('reward-123'),
    );
    expect(state.rewardQueue.length).toBe(0);
  });

  it('clears all notifications at once', () => {
    const stateWithItems: GamificationState = {
      ...initialTestState,
      rewardQueue: [
        { id: '1', title: 'A', xp: 10, coins: 5, createdAt: 1 },
        { id: '2', title: 'B', xp: 20, coins: 10, createdAt: 2 },
      ],
    };

    const state = gamificationReducer(stateWithItems, clearAllRewardNotifications());
    expect(state.rewardQueue.length).toBe(0);
  });

  it('sets and clears a theme live preview', () => {
    const dummyTheme: CatalogItem = {
      id: 'thm-1',
      code: 'THEME_CYBERPUNK_NEON',
      name: 'Cyberpunk Neon',
      description: 'Neon theme',
      type: 'THEME',
      unlockLevel: 2,
      costCoins: 100,
      isUnlocked: true,
      isEquipped: false,
      canAfford: true,
    };

    const previewState = gamificationReducer(initialTestState, setPreviewTheme(dummyTheme));
    expect(previewState.previewTheme?.code).toBe('THEME_CYBERPUNK_NEON');

    const clearedState = gamificationReducer(previewState, clearPreviewTheme());
    expect(clearedState.previewTheme).toBeNull();
  });

  it('sets leaderboard period via setLeaderboardPeriod', () => {
    const state = gamificationReducer(
      initialTestState,
      setLeaderboardPeriod('weekly'),
    );
    expect(state.leaderboardPeriod).toBe('weekly');
  });

  it('hydrates structured { period, entries, myStanding } response on fetchLeaderboard.fulfilled', () => {
    const state = gamificationReducer(initialTestState, {
      type: fetchLeaderboard.fulfilled.type,
      payload: {
        period: 'weekly',
        entries: [
          {
            userId: 'u-1',
            id: 'u-1',
            username: 'hero_top',
            level: 5,
            xp: 1200,
            currentStreak: 7,
            rank: 1,
            league: 'DIAMOND',
            isTopThree: true,
          },
        ],
        myStanding: {
          rank: 4,
          league: 'GOLD',
          xp: 650,
          xpToNextRank: 120,
          rivalUsername: 'rival_3',
        },
      },
    });

    expect(state.leaderboardPeriod).toBe('weekly');
    expect(state.leaderboard).toHaveLength(1);
    expect(state.leaderboard[0].league).toBe('DIAMOND');
    expect(state.leaderboard[0].isTopThree).toBe(true);
    expect(state.myStanding?.rank).toBe(4);
    expect(state.myStanding?.rivalUsername).toBe('rival_3');
  });

  it('defensively supports legacy direct array response on fetchLeaderboard.fulfilled', () => {
    const state = gamificationReducer(initialTestState, {
      type: fetchLeaderboard.fulfilled.type,
      payload: [
        {
          id: 'u-legacy',
          username: 'legacy_user',
          level: 2,
          xp: 300,
          currentStreak: 2,
          rank: 1,
        },
      ],
    });

    expect(state.leaderboard).toHaveLength(1);
    expect(state.leaderboard[0].username).toBe('legacy_user');
    expect(state.myStanding).toBeNull();
  });
});
