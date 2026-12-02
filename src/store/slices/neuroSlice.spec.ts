import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import api from '../../services/api';
import neuroReducer, {
  fetchNeuroStatus,
  startFocusSession,
  completeFocusSession,
  abandonFocusSession,
  activateRestShield,
  completeZenSession,
  fetchAchievementTree,
  claimAchievementNode,
  clearLastClaimedNode,
  clearNeuroError,
  normalizeNeuroWellness,
  selectAchievementsByBranchMemo,
  selectClaimableAchievementsCountMemo,
  type EvaluatedAchievementNode,
  type NeuroState,
} from './neuroSlice';

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockedApi = vi.mocked(api);

describe('Neuro Redux Slice (neuroSlice.ts)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const sampleNodes: EvaluatedAchievementNode[] = [
    {
      id: 'node-dop-1',
      code: 'DOP_1',
      branch: 'DOPAMINE',
      tier: 1,
      title: 'Primer Impulso',
      description: 'Completa 5 tareas',
      parentId: null,
      xpReward: 100,
      coinReward: 40,
      isUnlocked: true,
      isClaimed: false,
      parentClaimed: true,
      canClaim: true,
    },
    {
      id: 'node-dop-2',
      code: 'DOP_2',
      branch: 'DOPAMINE',
      tier: 2,
      title: 'Racha Imparable',
      description: 'Completa 25 tareas',
      parentId: 'node-dop-1',
      parentCode: 'DOP_1',
      xpReward: 250,
      coinReward: 100,
      isUnlocked: true,
      isClaimed: false,
      parentClaimed: false,
      canClaim: false,
    },
    {
      id: 'node-nor-1',
      code: 'NOR_1',
      branch: 'NORADRENALINE',
      tier: 1,
      title: 'Foco Profundo',
      description: 'Completa 1 sesión de foco',
      parentId: null,
      xpReward: 80,
      coinReward: 30,
      isUnlocked: true,
      isClaimed: false,
      parentClaimed: true,
      canClaim: true,
    },
    {
      id: 'node-gaba-1',
      code: 'GABA_1',
      branch: 'GABA',
      tier: 1,
      title: 'Mente Serena',
      description: 'Completa 1 sesión zen',
      parentId: null,
      xpReward: 60,
      coinReward: 20,
      isUnlocked: false,
      isClaimed: false,
      parentClaimed: true,
      canClaim: false,
    },
    {
      id: 'node-mas-1',
      code: 'MAS_1',
      branch: 'MASTERY',
      tier: 1,
      title: 'Maestro Ploty',
      description: 'Alcanza nivel 10',
      parentId: null,
      xpReward: 500,
      coinReward: 200,
      isUnlocked: false,
      isClaimed: false,
      parentClaimed: true,
      canClaim: false,
    },
  ];

  const baseState: NeuroState = {
    wellness: {
      loadLevel: 'OPTIMAL',
      status: 'OPTIMAL',
      message: 'Ritmo saludable',
      todayCompletions: 3,
      todayFocusMinutes: 25,
      recommendBreak: false,
      restShields: 2,
      lastRestShieldUsedAt: null,
      zenSessionsCompleted: 1,
      focusMinutesTotal: 120,
    },
    dailyQuests: null,
    activeFocusSession: null,
    achievementTree: sampleNodes,
    lastClaimedNode: null,
    loading: false,
    actionLoading: false,
    error: 'Some error',
  };

  it('normalizes wellness status -> loadLevel preserving all fields', () => {
    const normalized = normalizeNeuroWellness({
      status: 'REST_RECOMMENDED',
      message: 'Toma una pausa',
      todayCompletions: 12,
      todayFocusMinutes: 180,
      recommendBreak: true,
      restShields: 1,
      lastRestShieldUsedAt: '2026-12-01T10:00:00Z',
      zenSessionsCompleted: 4,
      focusMinutesTotal: 450,
    });

    expect(normalized?.loadLevel).toBe('REST_RECOMMENDED');
    expect(normalized?.status).toBe('REST_RECOMMENDED');
    expect(normalized?.restShields).toBe(1);
    expect(normalized?.zenSessionsCompleted).toBe(4);
    expect(normalized?.focusMinutesTotal).toBe(450);
  });

  it('fetches /neuro/status and hydrates wellness, dailyQuests, and activeFocusSession', async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: {
        wellness: {
          status: 'HIGH',
          message: 'Carga elevada hoy',
          todayCompletions: 8,
          todayFocusMinutes: 90,
          recommendBreak: false,
          restShields: 2,
          lastRestShieldUsedAt: null,
          zenSessionsCompleted: 2,
          focusMinutesTotal: 300,
        },
        dailyQuests: {
          secondsUntilReset: 14400,
          quests: [
            {
              id: 'q-1',
              title: 'Completa 3 tareas',
              target: 3,
              progress: 2,
              completed: false,
            },
          ],
        },
        activeFocusSession: {
          id: 'fs-1',
          plannedMinutes: 25,
          status: 'ACTIVE',
          startedAt: '2026-12-01T20:00:00Z',
        },
      },
    } as any);

    const store = configureStore({ reducer: { neuro: neuroReducer } });
    await store.dispatch(fetchNeuroStatus());

    const state = store.getState().neuro;
    expect(mockedApi.get).toHaveBeenCalledWith('/neuro/status');
    expect(state.loading).toBe(false);
    expect(state.wellness?.loadLevel).toBe('HIGH');
    expect(state.dailyQuests?.secondsUntilReset).toBe(14400);
    expect(state.dailyQuests?.quests).toHaveLength(1);
    expect(state.activeFocusSession?.id).toBe('fs-1');
  });

  it('starts, completes, and abandons focus sessions via /neuro/focus endpoints', async () => {
    const store = configureStore({
      reducer: { neuro: neuroReducer },
      preloadedState: { neuro: baseState },
    });

    mockedApi.post.mockResolvedValueOnce({
      data: {
        id: 'fs-99',
        plannedMinutes: 25,
        activityId: 'act-1',
        status: 'ACTIVE',
        startedAt: '2026-12-01T21:00:00Z',
      },
    } as any);

    await store.dispatch(
      startFocusSession({ plannedMinutes: 25, activityId: 'act-1' }),
    );
    expect(mockedApi.post).toHaveBeenCalledWith('/neuro/focus/start', {
      plannedMinutes: 25,
      activityId: 'act-1',
    });
    expect(store.getState().neuro.activeFocusSession?.id).toBe('fs-99');

    mockedApi.post.mockResolvedValueOnce({
      data: {
        session: {
          id: 'fs-99',
          plannedMinutes: 25,
          actualMinutes: 25,
          status: 'COMPLETED',
          startedAt: '2026-12-01T21:00:00Z',
        },
        reward: {
          eligible: true,
          baseXp: 25,
          focusBonusXp: 15,
          totalXp: 40,
          coins: 10,
        },
        leveledUp: false,
        updatedUser: { focusMinutesTotal: 145 },
      },
    } as any);

    await store.dispatch(
      completeFocusSession({ id: 'fs-99', actualMinutes: 25 }),
    );
    expect(mockedApi.post).toHaveBeenCalledWith('/neuro/focus/fs-99/complete', {
      actualMinutes: 25,
    });
    expect(store.getState().neuro.activeFocusSession).toBeNull();
    expect(store.getState().neuro.wellness?.focusMinutesTotal).toBe(145);
    expect(store.getState().neuro.wellness?.todayFocusMinutes).toBe(50);

    // Start another and abandon
    mockedApi.post.mockResolvedValueOnce({
      data: {
        id: 'fs-100',
        plannedMinutes: 50,
        status: 'ACTIVE',
        startedAt: '2026-12-01T22:00:00Z',
      },
    } as any);
    await store.dispatch(startFocusSession({ plannedMinutes: 50 }));
    expect(store.getState().neuro.activeFocusSession?.id).toBe('fs-100');

    mockedApi.post.mockResolvedValueOnce({
      data: { session: { id: 'fs-100', status: 'ABANDONED' } },
    } as any);
    await store.dispatch(abandonFocusSession('fs-100'));
    expect(mockedApi.post).toHaveBeenCalledWith('/neuro/focus/fs-100/abandon');
    expect(store.getState().neuro.activeFocusSession).toBeNull();
  });

  it('activates rest shield and updates wellness.restShields', async () => {
    const store = configureStore({
      reducer: { neuro: neuroReducer },
      preloadedState: { neuro: baseState },
    });

    mockedApi.post.mockResolvedValueOnce({
      data: {
        activated: true,
        remainingRestShields: 1,
        lastRestShieldUsedAt: '2026-12-01T21:30:00Z',
      },
    } as any);

    await store.dispatch(activateRestShield());
    expect(mockedApi.post).toHaveBeenCalledWith('/neuro/gaba/rest-shield');
    expect(store.getState().neuro.wellness?.restShields).toBe(1);
    expect(store.getState().neuro.wellness?.lastRestShieldUsedAt).toBe(
      '2026-12-01T21:30:00Z',
    );
  });

  it('completes zen session and updates wellness.zenSessionsCompleted', async () => {
    const store = configureStore({
      reducer: { neuro: neuroReducer },
      preloadedState: { neuro: baseState },
    });

    mockedApi.post.mockResolvedValueOnce({
      data: {
        xpAwarded: 20,
        cappedToday: false,
        zenSessionsToday: 1,
        zenSessionsCompleted: 2,
        leveledUp: false,
        updatedUser: { xp: 220, zenSessionsCompleted: 2 },
      },
    } as any);

    await store.dispatch(completeZenSession(undefined));
    expect(mockedApi.post).toHaveBeenCalledWith('/neuro/gaba/zen-complete', {});
    expect(store.getState().neuro.wellness?.zenSessionsCompleted).toBe(2);
  });

  it('fetches achievement tree supporting both { nodes } object and direct array', async () => {
    const store = configureStore({ reducer: { neuro: neuroReducer } });

    mockedApi.get.mockResolvedValueOnce({
      data: { nodes: sampleNodes, metrics: {}, summary: {} },
    } as any);
    await store.dispatch(fetchAchievementTree());
    expect(store.getState().neuro.achievementTree).toHaveLength(5);

    mockedApi.get.mockResolvedValueOnce({
      data: sampleNodes.slice(0, 2),
    } as any);
    await store.dispatch(fetchAchievementTree());
    expect(store.getState().neuro.achievementTree).toHaveLength(2);
  });

  it('claims an achievement node, updates child parentClaimed/canClaim, and stores lastClaimedNode', async () => {
    const store = configureStore({
      reducer: { neuro: neuroReducer },
      preloadedState: { neuro: baseState },
    });

    mockedApi.post.mockResolvedValueOnce({
      data: {
        claimedNode: {
          ...sampleNodes[0],
          isClaimed: true,
          canClaim: false,
        },
        xpGained: 100,
        coinsGained: 40,
        leveledUp: true,
        updatedUser: { xp: 400, coins: 90, level: 3 },
      },
    } as any);

    await store.dispatch(claimAchievementNode('node-dop-1'));
    const state = store.getState().neuro;

    const parent = state.achievementTree.find((n) => n.id === 'node-dop-1');
    const child = state.achievementTree.find((n) => n.id === 'node-dop-2');

    expect(parent?.isClaimed).toBe(true);
    expect(parent?.canClaim).toBe(false);
    expect(child?.parentClaimed).toBe(true);
    expect(child?.canClaim).toBe(true);

    expect(state.lastClaimedNode).not.toBeNull();
    expect(state.lastClaimedNode?.xpGained).toBe(100);
    expect(state.lastClaimedNode?.coinsGained).toBe(40);
    expect(state.lastClaimedNode?.leveledUp).toBe(true);
  });

  it('handles sync reducers clearLastClaimedNode and clearNeuroError', () => {
    const withClaim: NeuroState = {
      ...baseState,
      lastClaimedNode: {
        node: sampleNodes[0],
        xpGained: 100,
        coinsGained: 40,
        leveledUp: false,
      },
      error: 'Error temporal',
    };

    const s1 = neuroReducer(withClaim, clearLastClaimedNode());
    expect(s1.lastClaimedNode).toBeNull();

    const s2 = neuroReducer(s1, clearNeuroError());
    expect(s2.error).toBeNull();
  });

  it('computes memoized selectors selectAchievementsByBranchMemo and selectClaimableAchievementsCountMemo', () => {
    const rootState = { neuro: baseState };
    const grouped1 = selectAchievementsByBranchMemo(rootState);
    const grouped2 = selectAchievementsByBranchMemo(rootState);

    expect(grouped1).toBe(grouped2); // referential equality via createSelector
    expect(Object.isFrozen(grouped1)).toBe(true);
    expect(grouped1.DOPAMINE).toHaveLength(2);
    expect(grouped1.NORADRENALINE).toHaveLength(1);
    expect(grouped1.GABA).toHaveLength(1);
    expect(grouped1.MASTERY).toHaveLength(1);

    const claimableCount = selectClaimableAchievementsCountMemo(rootState);
    expect(claimableCount).toBe(2); // node-dop-1 & node-nor-1
  });
});
