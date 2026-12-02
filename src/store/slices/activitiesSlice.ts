import {
  createSlice,
  createAsyncThunk,
  createSelector,
  type PayloadAction,
} from '@reduxjs/toolkit';
import api from '../../services/api';
import {
  computeActivitiesSummary,
  selectFilteredActivities,
  type ActivityItem,
  type ActivityFilters,
  type ActivityTrackingMode,
} from '../../common/fp/activity-selectors.fp';

export type Activity = ActivityItem;
export type { ActivityItem, ActivityFilters, ActivityTrackingMode };

export interface CreateActivityPayload {
  title: string;
  description?: string;
  type: 'SINGLE' | 'RECURRING';
  recurrence?: string;
  recurrenceInterval?: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  xpReward?: number;
  coinReward?: number;
  dueDate?: string | null;
  projectId?: string | null;
  assigneeId?: string | null;
  trackingMode?: ActivityTrackingMode;
  targetValue?: number | null;
  currentValue?: number;
  unit?: string | null;
  stepValue?: number;
  category?: string | null;
}

export type UpdateActivityPayload = Partial<ActivityItem>;

export interface ActivityProgressResult {
  nextValue: number;
  progressPercent: number;
  crossedMilestones: number[];
  milestoneBonusXp: number;
  isCompleted: boolean;
}

export interface ActivityCompletedResult {
  activity?: ActivityItem;
  log?: any;
  xpEarned?: number;
  coinsEarned?: number;
  newLevel?: number;
  leveledUp?: boolean;
  previousLevel?: number;
  newStreak?: number;
  isCriticalBonus?: boolean;
  criticalBonusXp?: number;
  criticalBonusCoins?: number;
  unlockedMedals?: any[];
  updatedUser?: any;
}

export interface UpdateActivityProgressResponse {
  activity: ActivityItem;
  progress?: ActivityProgressResult;
  milestoneBonusXp?: number;
  completedResult?: ActivityCompletedResult | null;
  updatedUser?: any;
}

export interface CompletionReward {
  xpGained: number;
  coinsGained: number;
  xpEarned?: number;
  coinsEarned?: number;
  newLevel?: number;
  newTotalXp?: number;
  newCoins?: number;
  currentStreak?: number;
  leveledUp: boolean;
  unlockedMedals?: any[];
  activityTitle: string;
  isCriticalBonus?: boolean;
  criticalBonusXp?: number;
  criticalBonusCoins?: number;
  milestoneBonusXp?: number;
  crossedMilestones?: number[];
}

export type LastRewardFeedback = CompletionReward;

export interface ActivitiesState {
  activities: ActivityItem[];
  selectedActivity: ActivityItem | null;
  filters: ActivityFilters;
  loading: boolean;
  completingId: string | null;
  error: string | null;
  conflictNotice?: string | null;
  lastReward: CompletionReward | null;
}

const initialState: ActivitiesState = {
  activities: [],
  selectedActivity: null,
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
  conflictNotice: null,
  lastReward: null,
};

export const fetchActivities = createAsyncThunk(
  'activities/fetchActivities',
  async (filters: Partial<ActivityFilters> | undefined, { rejectWithValue }) => {
    try {
      const params: Record<string, string> = {};
      if (filters?.projectId) params.projectId = filters.projectId;
      if (filters?.type && filters.type !== 'ALL') params.type = filters.type;
      if (filters?.status && filters.status !== 'ALL') params.status = filters.status;
      if (filters?.priority && filters.priority !== 'ALL') params.priority = filters.priority;

      const response = await api.get('/activities', { params });
      return response.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to fetch activities';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const createActivity = createAsyncThunk(
  'activities/createActivity',
  async (
    payload: CreateActivityPayload,
    { rejectWithValue },
  ) => {
    try {
      const response = await api.post('/activities', payload);
      return response.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create activity';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const updateActivity = createAsyncThunk(
  'activities/updateActivity',
  async (
    payload: { id: string; data: UpdateActivityPayload },
    { rejectWithValue },
  ) => {
    try {
      const response = await api.patch(`/activities/${payload.id}`, payload.data);
      return response.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update activity';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const updateActivityProgress = createAsyncThunk(
  'activities/updateActivityProgress',
  async (
    { id, delta }: { id: string; delta: number },
    { rejectWithValue },
  ) => {
    try {
      const response = await api.patch(`/activities/${id}/progress`, { delta });
      return response.data as UpdateActivityProgressResponse;
    } catch (err: any) {
      const msg =
        err.response?.data?.message || 'Failed to update activity progress';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const deleteActivity = createAsyncThunk(
  'activities/deleteActivity',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/activities/${id}`);
      return id;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to delete activity';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const completeActivity = createAsyncThunk(
  'activities/completeActivity',
  async (
    payload: { id: string; note?: string; title?: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await api.post(`/activities/${payload.id}/complete`, {
        note: payload.note,
      });
        return {
        activityId: payload.id,
        title: payload.title || response.data.activity?.title || 'Activity',
        data: response.data,
      };
    } catch (err: any) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || 'Failed to complete activity';
      const normalizedMsg = Array.isArray(msg) ? msg[0] : msg;
      return rejectWithValue({ status, message: normalizedMsg });
    }
  },
);

export const activitiesSlice = createSlice({
  name: 'activities',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<ActivityFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCompletedReward: (state) => {
      state.lastReward = null;
    },
    clearActivitiesError: (state) => {
      state.error = null;
      state.conflictNotice = null;
    },
    clearConflictNotice: (state) => {
      state.conflictNotice = null;
    },
    setSelectedActivity: (state, action: PayloadAction<ActivityItem | null>) => {
      state.selectedActivity = action.payload;
    },
  },
  extraReducers: (builder) => {
    // fetchActivities
    builder.addCase(fetchActivities.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchActivities.fulfilled, (state, action) => {
      state.loading = false;
      state.activities = action.payload;
    });
    builder.addCase(fetchActivities.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // createActivity
    builder.addCase(createActivity.fulfilled, (state, action) => {
      state.error = null;
      state.activities.unshift(action.payload);
    });
    builder.addCase(createActivity.rejected, (state, action) => {
      state.error = action.payload as string;
    });

    // updateActivity
    builder.addCase(updateActivity.fulfilled, (state, action) => {
      state.error = null;
      const index = state.activities.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        state.activities[index] = action.payload;
      }
    });
    builder.addCase(updateActivity.rejected, (state, action) => {
      state.error = action.payload as string;
    });

    // deleteActivity
    builder.addCase(deleteActivity.fulfilled, (state, action) => {
      state.error = null;
      state.activities = state.activities.filter((a) => a.id !== action.payload);
    });
    builder.addCase(deleteActivity.rejected, (state, action) => {
      state.error = action.payload as string;
    });


    // updateActivityProgress (COUNTER tracking mode)
    builder.addCase(updateActivityProgress.pending, (state, action) => {
      state.completingId = action.meta.arg.id;
      state.error = null;
    });
    builder.addCase(updateActivityProgress.fulfilled, (state, action) => {
      state.completingId = null;
      const payload = action.payload;
      const updatedActivity =
        payload?.completedResult?.activity ?? payload?.activity;
      const targetId = updatedActivity?.id ?? action.meta.arg.id;

      if (updatedActivity) {
        const index = state.activities.findIndex((a) => a.id === targetId);
        if (index !== -1) {
          state.activities[index] = {
            ...state.activities[index],
            ...updatedActivity,
          };
        }
        if (state.selectedActivity?.id === targetId) {
          state.selectedActivity = {
            ...state.selectedActivity,
            ...updatedActivity,
          };
        }
      }

      const milestoneBonusXp = Number(
        payload?.milestoneBonusXp ?? payload?.progress?.milestoneBonusXp ?? 0,
      );
      const crossedMilestones = payload?.progress?.crossedMilestones ?? [];

      if (payload?.completedResult) {
        const cr = payload.completedResult;
        const uUser = cr.updatedUser ?? payload.updatedUser;
        const xpEarned = Number(cr.xpEarned ?? 0);
        const coinsEarned = Number(cr.coinsEarned ?? 0);
        state.lastReward = {
          xpGained: xpEarned,
          coinsGained: coinsEarned,
          xpEarned,
          coinsEarned,
          newLevel: cr.newLevel ?? uUser?.level,
          newTotalXp: uUser?.xp,
          newCoins: uUser?.coins,
          currentStreak: cr.newStreak ?? uUser?.currentStreak ?? 1,
          leveledUp: Boolean(cr.leveledUp),
          unlockedMedals: cr.unlockedMedals ?? [],
          activityTitle: updatedActivity?.title ?? 'Activity',
          isCriticalBonus: Boolean(cr.isCriticalBonus),
          criticalBonusXp: Number(cr.criticalBonusXp ?? 0),
          criticalBonusCoins: Number(cr.criticalBonusCoins ?? 0),
          milestoneBonusXp,
          crossedMilestones,
        };
      } else if (milestoneBonusXp > 0) {
        state.lastReward = {
          xpGained: milestoneBonusXp,
          coinsGained: 0,
          xpEarned: milestoneBonusXp,
          coinsEarned: 0,
          leveledUp: false,
          unlockedMedals: [],
          activityTitle: updatedActivity?.title ?? 'Activity',
          milestoneBonusXp,
          crossedMilestones,
          isCriticalBonus: false,
          criticalBonusXp: 0,
          criticalBonusCoins: 0,
        };
      }
    });
    builder.addCase(updateActivityProgress.rejected, (state, action) => {
      state.completingId = null;
      state.error =
        (action.payload as string) || 'Error al actualizar el progreso';
    });

    builder.addCase(completeActivity.pending, (state, action) => {
      state.completingId = action.meta.arg.id;
      state.error = null;
      state.conflictNotice = null;
    });
    builder.addCase(completeActivity.fulfilled, (state, action) => {
      state.completingId = null;
      const { activityId, title, data } = action.payload;
      const updatedActivity = data.activity;

      // Update in activity list
      const index = state.activities.findIndex((a) => a.id === activityId);
      if (index !== -1) {
        if (updatedActivity) {
          state.activities[index] = {
            ...state.activities[index],
            ...updatedActivity,
          };
        } else {
          state.activities[index].status = 'COMPLETED';
        }
      }

      if (state.selectedActivity?.id === activityId) {
        if (updatedActivity) {
          state.selectedActivity = {
            ...state.selectedActivity,
            ...updatedActivity,
          };
        } else {
          state.selectedActivity.status = 'COMPLETED';
        }
      }

      const reward = data.rewards || data.reward || data || {};
      const updatedStats =
        data.updatedStats || data.userStats || data.updatedUser || {};
      const xpGained = Number(
        reward.xpGained ?? reward.xpEarned ?? data.xpEarned ?? data.xpGained ?? 0,
      );
      const coinsGained = Number(
        reward.coinsGained ??
          reward.coinsEarned ??
          data.coinsEarned ??
          data.coinsGained ??
          0,
      );
      const isCriticalBonus = Boolean(
        data.isCriticalBonus ?? reward.isCriticalBonus ?? false,
      );
      const criticalBonusXp = Number(
        data.criticalBonusXp ?? reward.criticalBonusXp ?? 0,
      );
      const criticalBonusCoins = Number(
        data.criticalBonusCoins ?? reward.criticalBonusCoins ?? 0,
      );

      state.lastReward = {
        xpGained,
        coinsGained,
        xpEarned: xpGained,
        coinsEarned: coinsGained,
        newLevel: data.newLevel ?? reward.newLevel ?? updatedStats.level,
        newTotalXp: reward.newTotalXp ?? updatedStats.xp,
        newCoins: reward.newCoins ?? updatedStats.coins,
        currentStreak:
          data.newStreak ??
          reward.streakDays ??
          reward.currentStreak ??
          updatedStats.currentStreak ??
          1,
        leveledUp: Boolean(data.leveledUp ?? reward.leveledUp ?? data.levelUp),
        unlockedMedals:
          data.unlockedMedals ||
          reward.unlockedMedals ||
          data.newlyUnlockedItems ||
          [],
        activityTitle: title,
        isCriticalBonus,
        criticalBonusXp,
        criticalBonusCoins,
        milestoneBonusXp: Number(data.milestoneBonusXp ?? 0),
        crossedMilestones: data.crossedMilestones ?? [],
      };
    });
    builder.addCase(completeActivity.rejected, (state, action) => {
      state.completingId = null;
      const payload = action.payload as
        | { status?: number; message?: string }
        | string
        | undefined;
      if (typeof payload === 'object' && payload?.status === 409) {
        state.conflictNotice =
          '¡Hábito completado por hoy! Ya registraste este ciclo en el día actual. Vuelve mañana para mantener tu racha.';
        state.error = null;
      } else {
        state.error =
          typeof payload === 'object'
            ? payload?.message || 'Error al completar la actividad'
            : payload || 'Error al completar la actividad';
      }
    });
  },
});

export const {
  setFilters,
  clearCompletedReward,
  clearActivitiesError,
  clearConflictNotice,
  setSelectedActivity,
} = activitiesSlice.actions;

// ==========================================
// MEMOIZED SELECTORS (createSelector)
// ==========================================
const selectActivitiesList = (state: { activities: ActivitiesState }) =>
  state.activities.activities;
const selectActivitiesFilters = (state: { activities: ActivitiesState }) =>
  state.activities.filters;
const selectCurrentUserId = (state: { auth: { user: { id: string } | null } }) =>
  state.auth.user?.id;

export const selectFilteredActivitiesMemo = createSelector(
  [selectActivitiesList, selectActivitiesFilters, selectCurrentUserId],
  (activities, filters, currentUserId) =>
    selectFilteredActivities(activities, filters, currentUserId),
);

export const selectActivitiesSummaryMemo = createSelector(
  [selectFilteredActivitiesMemo],
  (filtered) => computeActivitiesSummary(filtered),
);

export default activitiesSlice.reducer;
