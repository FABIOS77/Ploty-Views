import {
  createSlice,
  createAsyncThunk,
  createSelector,
} from '@reduxjs/toolkit';
import api from '../../services/api';

export type WellnessLoadLevel = 'OPTIMAL' | 'HIGH' | 'REST_RECOMMENDED';

export interface NeuroWellness {
  loadLevel: WellnessLoadLevel;
  status?: WellnessLoadLevel;
  message: string;
  todayCompletions: number;
  todayFocusMinutes: number;
  recommendBreak?: boolean;
  restShields: number;
  lastRestShieldUsedAt?: string | null;
  zenSessionsCompleted: number;
  focusMinutesTotal: number;
}

export interface DailyQuest {
  id: string;
  code?: string;
  title: string;
  description?: string;
  category?: string;
  target: number;
  progress: number;
  completed: boolean;
  xpReward?: number;
  coinReward?: number;
  [key: string]: unknown;
}

export interface DailyQuestsState {
  secondsUntilReset: number;
  quests: DailyQuest[];
}

export interface FocusSession {
  id: string;
  userId?: string;
  activityId?: string | null;
  plannedMinutes: number;
  actualMinutes?: number | null;
  status: 'ACTIVE' | 'COMPLETED' | 'ABANDONED' | string;
  startedAt: string;
  endedAt?: string | null;
  xpAwarded?: number;
  coinsAwarded?: number;
  activity?: {
    id: string;
    title: string;
  } | null;
}

export interface FocusRewardSummary {
  eligible: boolean;
  baseXp: number;
  focusBonusXp: number;
  totalXp: number;
  coins: number;
}

export interface CompleteFocusSessionResponse {
  session: FocusSession;
  reward: FocusRewardSummary;
  leveledUp: boolean;
  newLevel?: number;
  updatedUser?: any;
}

export interface RestShieldResponse {
  activated: boolean;
  remainingRestShields: number;
  lastRestShieldUsedAt?: string | null;
  lastActivityDate?: string | null;
  updatedUser?: any;
}

export interface ZenCompleteResponse {
  xpAwarded: number;
  cappedToday: boolean;
  zenSessionsToday: number;
  zenSessionsCompleted: number;
  leveledUp: boolean;
  updatedUser?: any;
}

export type AchievementBranch = 'DOPAMINE' | 'NORADRENALINE' | 'GABA' | 'MASTERY';

export interface EvaluatedAchievementNode {
  id: string;
  code?: string;
  branch: AchievementBranch;
  tier?: number;
  title: string;
  description: string;
  icon?: string;
  parentId?: string | null;
  parentCode?: string | null;
  targetValue?: number;
  currentValue?: number;
  progressPercent?: number;
  xpReward: number;
  coinReward: number;
  isUnlocked: boolean;
  isClaimed: boolean;
  parentClaimed?: boolean;
  canClaim: boolean;
}

export interface ClaimAchievementNodeResponse {
  claimedNode: EvaluatedAchievementNode;
  xpGained: number;
  coinsGained: number;
  leveledUp: boolean;
  updatedUser?: any;
}

export interface LastClaimedNode {
  node: EvaluatedAchievementNode;
  xpGained: number;
  coinsGained: number;
  leveledUp: boolean;
}

export type AchievementsByBranch = Readonly<
  Record<AchievementBranch, readonly EvaluatedAchievementNode[]>
>;

export interface NeuroState {
  wellness: NeuroWellness | null;
  dailyQuests: DailyQuestsState | null;
  activeFocusSession: FocusSession | null;
  achievementTree: EvaluatedAchievementNode[];
  lastClaimedNode: LastClaimedNode | null;
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
}

export const normalizeNeuroWellness = (raw: any): NeuroWellness | null => {
  if (!raw || typeof raw !== 'object') return null;
  const loadLevel: WellnessLoadLevel = raw.loadLevel ?? raw.status ?? 'OPTIMAL';
  return {
    ...raw,
    loadLevel,
    status: raw.status ?? loadLevel,
    message: raw.message ?? '',
    todayCompletions: Number(raw.todayCompletions ?? 0),
    todayFocusMinutes: Number(raw.todayFocusMinutes ?? 0),
    recommendBreak: Boolean(
      raw.recommendBreak ?? loadLevel === 'REST_RECOMMENDED',
    ),
    restShields: Number(raw.restShields ?? 0),
    lastRestShieldUsedAt: raw.lastRestShieldUsedAt ?? null,
    zenSessionsCompleted: Number(raw.zenSessionsCompleted ?? 0),
    focusMinutesTotal: Number(raw.focusMinutesTotal ?? 0),
  };
};

const initialState: NeuroState = {
  wellness: null,
  dailyQuests: null,
  activeFocusSession: null,
  achievementTree: [],
  lastClaimedNode: null,
  loading: false,
  actionLoading: false,
  error: null,
};

const extractErrorMessage = (err: any, fallback: string): string => {
  const msg = err?.response?.data?.message || fallback;
  return Array.isArray(msg) ? msg[0] : msg;
};

// ==========================================
// ASYNC THUNKS (/neuro)
// ==========================================

export const fetchNeuroStatus = createAsyncThunk(
  'neuro/fetchNeuroStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/neuro/status');
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to fetch neuro status'),
      );
    }
  },
);

export const startFocusSession = createAsyncThunk(
  'neuro/startFocusSession',
  async (
    payload: { plannedMinutes: number; activityId?: string | null },
    { rejectWithValue },
  ) => {
    try {
      const body: Record<string, unknown> = {
        plannedMinutes: payload.plannedMinutes,
      };
      if (payload.activityId) {
        body.activityId = payload.activityId;
      }
      const response = await api.post('/neuro/focus/start', body);
      return response.data as FocusSession | { session: FocusSession };
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to start focus session'),
      );
    }
  },
);

export const completeFocusSession = createAsyncThunk(
  'neuro/completeFocusSession',
  async (
    payload: { id: string; actualMinutes?: number },
    { rejectWithValue },
  ) => {
    try {
      const body =
        payload.actualMinutes !== undefined
          ? { actualMinutes: payload.actualMinutes }
          : {};
      const response = await api.post(
        `/neuro/focus/${payload.id}/complete`,
        body,
      );
      return response.data as CompleteFocusSessionResponse;
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to complete focus session'),
      );
    }
  },
);

export const abandonFocusSession = createAsyncThunk(
  'neuro/abandonFocusSession',
  async (
    idOrPayload: string | { id: string },
    { rejectWithValue },
  ) => {
    try {
      const id =
        typeof idOrPayload === 'string' ? idOrPayload : idOrPayload.id;
      const response = await api.post(`/neuro/focus/${id}/abandon`);
      return response.data as FocusSession | { session: FocusSession };
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to abandon focus session'),
      );
    }
  },
);

export const activateRestShield = createAsyncThunk(
  'neuro/activateRestShield',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/neuro/gaba/rest-shield');
      return response.data as RestShieldResponse;
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to activate rest shield'),
      );
    }
  },
);

export const completeZenSession = createAsyncThunk(
  'neuro/completeZenSession',
  async (
    payload: { durationSeconds?: number } | undefined,
    { rejectWithValue },
  ) => {
    try {
      const response = await api.post(
        '/neuro/gaba/zen-complete',
        payload ?? {},
      );
      return response.data as ZenCompleteResponse;
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to complete zen session'),
      );
    }
  },
);

export const fetchAchievementTree = createAsyncThunk(
  'neuro/fetchAchievementTree',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/neuro/achievements/tree');
      return response.data as
        | EvaluatedAchievementNode[]
        | { nodes: EvaluatedAchievementNode[]; metrics?: any; summary?: any };
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to fetch achievement tree'),
      );
    }
  },
);

export const claimAchievementNode = createAsyncThunk(
  'neuro/claimAchievementNode',
  async (nodeId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/neuro/achievements/${nodeId}/claim`);
      return response.data as ClaimAchievementNodeResponse;
    } catch (err: any) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to claim achievement node'),
      );
    }
  },
);

// ==========================================
// SLICE
// ==========================================

export const neuroSlice = createSlice({
  name: 'neuro',
  initialState,
  reducers: {
    clearLastClaimedNode: (state) => {
      state.lastClaimedNode = null;
    },
    clearNeuroError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchNeuroStatus
    builder.addCase(fetchNeuroStatus.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchNeuroStatus.fulfilled, (state, action) => {
      state.loading = false;
      state.wellness = normalizeNeuroWellness(action.payload?.wellness);
      state.dailyQuests = action.payload?.dailyQuests ?? null;
      state.activeFocusSession = action.payload?.activeFocusSession ?? null;
    });
    builder.addCase(fetchNeuroStatus.rejected, (state, action) => {
      state.loading = false;
      state.error = (action.payload as string) || 'Error al cargar estado neuro';
    });

    // startFocusSession
    builder.addCase(startFocusSession.pending, (state) => {
      state.actionLoading = true;
      state.error = null;
    });
    builder.addCase(startFocusSession.fulfilled, (state, action) => {
      state.actionLoading = false;
      const payload = action.payload as any;
      state.activeFocusSession = payload?.session ?? payload ?? null;
    });
    builder.addCase(startFocusSession.rejected, (state, action) => {
      state.actionLoading = false;
      state.error =
        (action.payload as string) || 'Error al iniciar sesión de foco';
    });

    // completeFocusSession
    builder.addCase(completeFocusSession.pending, (state) => {
      state.actionLoading = true;
      state.error = null;
    });
    builder.addCase(completeFocusSession.fulfilled, (state, action) => {
      state.actionLoading = false;
      state.activeFocusSession = null;
      if (state.wellness) {
        const actualMinutes = Number(
          action.payload?.session?.actualMinutes ??
            action.payload?.session?.plannedMinutes ??
            0,
        );
        if (actualMinutes > 0) {
          state.wellness.todayFocusMinutes += actualMinutes;
        }
        if (typeof action.payload?.updatedUser?.focusMinutesTotal === 'number') {
          state.wellness.focusMinutesTotal =
            action.payload.updatedUser.focusMinutesTotal;
        } else if (actualMinutes > 0) {
          state.wellness.focusMinutesTotal += actualMinutes;
        }
      }
    });
    builder.addCase(completeFocusSession.rejected, (state, action) => {
      state.actionLoading = false;
      state.error =
        (action.payload as string) || 'Error al completar sesión de foco';
    });

    // abandonFocusSession
    builder.addCase(abandonFocusSession.pending, (state) => {
      state.actionLoading = true;
      state.error = null;
    });
    builder.addCase(abandonFocusSession.fulfilled, (state) => {
      state.actionLoading = false;
      state.activeFocusSession = null;
    });
    builder.addCase(abandonFocusSession.rejected, (state, action) => {
      state.actionLoading = false;
      state.error =
        (action.payload as string) || 'Error al abandonar sesión de foco';
    });

    // activateRestShield
    builder.addCase(activateRestShield.pending, (state) => {
      state.actionLoading = true;
      state.error = null;
    });
    builder.addCase(activateRestShield.fulfilled, (state, action) => {
      state.actionLoading = false;
      if (state.wellness) {
        if (typeof action.payload?.remainingRestShields === 'number') {
          state.wellness.restShields = action.payload.remainingRestShields;
        } else if (typeof action.payload?.updatedUser?.restShields === 'number') {
          state.wellness.restShields = action.payload.updatedUser.restShields;
        }
        if (action.payload?.lastRestShieldUsedAt !== undefined) {
          state.wellness.lastRestShieldUsedAt =
            action.payload.lastRestShieldUsedAt;
        }
      }
    });
    builder.addCase(activateRestShield.rejected, (state, action) => {
      state.actionLoading = false;
      state.error =
        (action.payload as string) || 'Error al activar escudo de descanso';
    });

    // completeZenSession
    builder.addCase(completeZenSession.pending, (state) => {
      state.actionLoading = true;
      state.error = null;
    });
    builder.addCase(completeZenSession.fulfilled, (state, action) => {
      state.actionLoading = false;
      if (state.wellness) {
        if (typeof action.payload?.zenSessionsCompleted === 'number') {
          state.wellness.zenSessionsCompleted =
            action.payload.zenSessionsCompleted;
        } else if (
          typeof action.payload?.updatedUser?.zenSessionsCompleted === 'number'
        ) {
          state.wellness.zenSessionsCompleted =
            action.payload.updatedUser.zenSessionsCompleted;
        } else {
          state.wellness.zenSessionsCompleted += 1;
        }
      }
    });
    builder.addCase(completeZenSession.rejected, (state, action) => {
      state.actionLoading = false;
      state.error =
        (action.payload as string) || 'Error al completar sesión zen';
    });

    // fetchAchievementTree
    builder.addCase(fetchAchievementTree.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAchievementTree.fulfilled, (state, action) => {
      state.loading = false;
      const raw = action.payload as any;
      if (Array.isArray(raw)) {
        state.achievementTree = raw;
      } else if (raw && Array.isArray(raw.nodes)) {
        state.achievementTree = raw.nodes;
      } else {
        state.achievementTree = [];
      }
    });
    builder.addCase(fetchAchievementTree.rejected, (state, action) => {
      state.loading = false;
      state.error =
        (action.payload as string) || 'Error al cargar árbol de logros';
    });

    // claimAchievementNode
    builder.addCase(claimAchievementNode.pending, (state) => {
      state.actionLoading = true;
      state.error = null;
    });
    builder.addCase(claimAchievementNode.fulfilled, (state, action) => {
      state.actionLoading = false;
      const claimed = action.payload?.claimedNode;
      const claimedId = claimed?.id ?? action.meta.arg;
      const existingTarget = state.achievementTree.find(
        (n) => n.id === claimedId,
      );
      const claimedCode = claimed?.code ?? existingTarget?.code;

      state.achievementTree = state.achievementTree.map((node) => {
        if (node.id === claimedId) {
          return {
            ...node,
            ...(claimed ?? {}),
            isUnlocked: true,
            isClaimed: true,
            canClaim: false,
          };
        }
        const isChildById = Boolean(node.parentId && node.parentId === claimedId);
        const isChildByCode = Boolean(
          claimedCode && node.parentCode && node.parentCode === claimedCode,
        );
        if (isChildById || isChildByCode) {
          const parentClaimed = true;
          return {
            ...node,
            parentClaimed,
            canClaim: Boolean(node.isUnlocked && !node.isClaimed && parentClaimed),
          };
        }
        return node;
      });

      const resolvedClaimedNode =
        state.achievementTree.find((n) => n.id === claimedId) ??
        (claimed
          ? {
              ...claimed,
              isUnlocked: true,
              isClaimed: true,
              canClaim: false,
            }
          : null);

      if (resolvedClaimedNode) {
        state.lastClaimedNode = {
          node: resolvedClaimedNode,
          xpGained: Number(
            action.payload?.xpGained ?? resolvedClaimedNode.xpReward ?? 0,
          ),
          coinsGained: Number(
            action.payload?.coinsGained ?? resolvedClaimedNode.coinReward ?? 0,
          ),
          leveledUp: Boolean(action.payload?.leveledUp),
        };
      }
    });
    builder.addCase(claimAchievementNode.rejected, (state, action) => {
      state.actionLoading = false;
      state.error =
        (action.payload as string) || 'Error al reclamar logro';
    });
  },
});

export const { clearLastClaimedNode, clearNeuroError } = neuroSlice.actions;

// ==========================================
// MEMOIZED SELECTORS (createSelector)
// ==========================================

const selectAchievementTree = (state: { neuro: NeuroState }) =>
  state.neuro.achievementTree;

export const selectAchievementsByBranchMemo = createSelector(
  [selectAchievementTree],
  (nodes): AchievementsByBranch =>
    Object.freeze({
      DOPAMINE: Object.freeze(nodes.filter((n) => n.branch === 'DOPAMINE')),
      NORADRENALINE: Object.freeze(
        nodes.filter((n) => n.branch === 'NORADRENALINE'),
      ),
      GABA: Object.freeze(nodes.filter((n) => n.branch === 'GABA')),
      MASTERY: Object.freeze(nodes.filter((n) => n.branch === 'MASTERY')),
    }),
);

export const selectClaimableAchievementsCountMemo = createSelector(
  [selectAchievementTree],
  (nodes): number => nodes.reduce((acc, n) => acc + (n.canClaim ? 1 : 0), 0),
);

export default neuroSlice.reducer;
