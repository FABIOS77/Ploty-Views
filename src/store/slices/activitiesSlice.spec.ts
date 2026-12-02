import { describe, it, expect } from 'vitest';
import activitiesReducer, {
  setFilters,
  clearCompletedReward,
  setSelectedActivity,
  completeActivity,
  updateActivityProgress,
  type ActivitiesState,
} from './activitiesSlice';
import type { ActivityItem } from '../../common/fp/activity-selectors.fp';

describe('Activities Redux Slice (activitiesSlice.ts)', () => {
  const dummyActivity: ActivityItem = {
    id: 'act-99',
    title: 'Daily Meditation',
    type: 'RECURRING',
    recurrence: 'DAILY',
    status: 'PENDING',
    priority: 'HIGH',
    xpReward: 30,
    coinReward: 15,
    creatorId: 'u-1',
    trackingMode: 'COUNTER',
    targetValue: 10,
    currentValue: 2,
    unit: 'min',
    stepValue: 2,
    category: 'Salud',
    projectId: null,
  };

  const initialTestState: ActivitiesState = {
    activities: [dummyActivity],
    selectedActivity: dummyActivity,
    filters: {
      scope: 'ALL',
      category: 'ALL',
      type: 'ALL',
      status: 'ALL',
      priority: 'ALL',
      assignedToMe: false,
    },
    loading: false,
    completingId: null,
    error: null,
    lastReward: {
      xpGained: 50,
      coinsGained: 25,
      newLevel: 2,
      newTotalXp: 200,
      newCoins: 100,
      currentStreak: 2,
      leveledUp: false,
      activityTitle: 'Past Task',
    },
  };

  it('handles setFilters to update filter criteria including scope and category', () => {
    const state = activitiesReducer(
      initialTestState,
      setFilters({
        type: 'RECURRING',
        priority: 'HIGH',
        scope: 'INDEPENDENT',
        category: 'Salud',
      }),
    );
    expect(state.filters.type).toBe('RECURRING');
    expect(state.filters.priority).toBe('HIGH');
    expect(state.filters.scope).toBe('INDEPENDENT');
    expect(state.filters.category).toBe('Salud');
    expect(state.filters.status).toBe('ALL'); // unchanged
  });

  it('handles clearCompletedReward to reset the dopamine reward modal state', () => {
    const state = activitiesReducer(initialTestState, clearCompletedReward());
    expect(state.lastReward).toBeNull();
  });

  it('handles setSelectedActivity to focus on a single task', () => {
    const state = activitiesReducer(initialTestState, setSelectedActivity(dummyActivity));
    expect(state.selectedActivity?.id).toBe('act-99');
    expect(state.selectedActivity?.title).toBe('Daily Meditation');
  });

  it('preserves critical bonus fields on completeActivity.fulfilled', () => {
    const action = {
      type: completeActivity.fulfilled.type,
      payload: {
        activityId: 'act-99',
        title: 'Daily Meditation',
        data: {
          activity: { ...dummyActivity, status: 'COMPLETED' },
          xpEarned: 60,
          coinsEarned: 30,
          newLevel: 3,
          leveledUp: true,
          newStreak: 5,
          isCriticalBonus: true,
          criticalBonusXp: 30,
          criticalBonusCoins: 15,
          unlockedMedals: [{ id: 'm-1', name: 'Zen Master' }],
        },
      },
    };

    const state = activitiesReducer(initialTestState, action);
    expect(state.completingId).toBeNull();
    expect(state.activities[0].status).toBe('COMPLETED');
    expect(state.lastReward?.isCriticalBonus).toBe(true);
    expect(state.lastReward?.criticalBonusXp).toBe(30);
    expect(state.lastReward?.criticalBonusCoins).toBe(15);
    expect(state.lastReward?.xpGained).toBe(60);
    expect(state.lastReward?.leveledUp).toBe(true);
  });

  it('handles updateActivityProgress lifecycle for milestone bonus and final completion', () => {
    const pendingState = activitiesReducer(initialTestState, {
      type: updateActivityProgress.pending.type,
      meta: { arg: { id: 'act-99', delta: 3 } },
    });
    expect(pendingState.completingId).toBe('act-99');

    // Intermediate milestone crossed (50%)
    const milestoneState = activitiesReducer(pendingState, {
      type: updateActivityProgress.fulfilled.type,
      meta: { arg: { id: 'act-99', delta: 3 } },
      payload: {
        activity: { ...dummyActivity, currentValue: 5, status: 'IN_PROGRESS' },
        progress: {
          nextValue: 5,
          progressPercent: 50,
          crossedMilestones: [50],
          milestoneBonusXp: 10,
          isCompleted: false,
        },
        milestoneBonusXp: 10,
        completedResult: null,
      },
    });
    expect(milestoneState.completingId).toBeNull();
    expect(milestoneState.activities[0].currentValue).toBe(5);
    expect(milestoneState.selectedActivity?.currentValue).toBe(5);
    expect(milestoneState.lastReward?.xpGained).toBe(10);
    expect(milestoneState.lastReward?.milestoneBonusXp).toBe(10);
    expect(milestoneState.lastReward?.crossedMilestones).toEqual([50]);
    expect(milestoneState.lastReward?.isCriticalBonus).toBe(false);

    // Goal reached -> completedResult present
    const completedState = activitiesReducer(milestoneState, {
      type: updateActivityProgress.fulfilled.type,
      meta: { arg: { id: 'act-99', delta: 5 } },
      payload: {
        activity: { ...dummyActivity, currentValue: 10, status: 'COMPLETED' },
        progress: {
          nextValue: 10,
          progressPercent: 100,
          crossedMilestones: [75, 100],
          milestoneBonusXp: 15,
          isCompleted: true,
        },
        milestoneBonusXp: 15,
        completedResult: {
          activity: { ...dummyActivity, currentValue: 10, status: 'COMPLETED' },
          xpEarned: 75,
          coinsEarned: 25,
          newLevel: 3,
          leveledUp: true,
          newStreak: 4,
          isCriticalBonus: true,
          criticalBonusXp: 20,
          criticalBonusCoins: 10,
          unlockedMedals: [],
        },
      },
    });
    expect(completedState.activities[0].status).toBe('COMPLETED');
    expect(completedState.lastReward?.xpGained).toBe(75);
    expect(completedState.lastReward?.coinsGained).toBe(25);
    expect(completedState.lastReward?.leveledUp).toBe(true);
    expect(completedState.lastReward?.isCriticalBonus).toBe(true);
    expect(completedState.lastReward?.criticalBonusXp).toBe(20);
    expect(completedState.lastReward?.milestoneBonusXp).toBe(15);
    expect(completedState.lastReward?.crossedMilestones).toEqual([75, 100]);

    // Rejected clears completingId and stores error
    const rejectedState = activitiesReducer(pendingState, {
      type: updateActivityProgress.rejected.type,
      payload: 'Progreso inválido',
    });
    expect(rejectedState.completingId).toBeNull();
    expect(rejectedState.error).toBe('Progreso inválido');
  });
});
