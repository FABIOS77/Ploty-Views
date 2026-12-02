import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface CatalogItem {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'THEME' | 'MEDAL' | 'TITLE' | 'AVATAR_FRAME' | 'FRAME' | 'BADGE';
  unlockLevel: number;
  costCoins: number;
  metadata?: any;
  isUnlocked: boolean;
  isEquipped: boolean;
  canAfford: boolean;
}

export type LeagueTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND' | 'LEGEND';

export type LeaderboardPeriod = 'all' | 'weekly';

export interface LeaderboardStanding {
  rank: number;
  league: LeagueTier;
  xp: number;
  xpToNextRank: number;
  rivalUsername: string | null;
}

export interface LeaderboardEntry {
  userId?: string;
  rank: number;
  id: string;
  username: string;
  avatarUrl?: string | null;
  xp: number;
  level: number;
  currentStreak: number;
  equippedMedal?: any;
  league?: LeagueTier;
  isTopThree?: boolean;
}

export type LeaderboardUser = LeaderboardEntry;

export interface LeaderboardResponse {
  period: LeaderboardPeriod;
  entries: LeaderboardEntry[];
  myStanding: LeaderboardStanding | null;
}

export interface FloatingRewardNotification {
  id: string;
  title: string;
  xp: number;
  coins: number;
  leveledUp?: boolean;
  newLevel?: number;
  medalName?: string;
  createdAt: number;
}

export interface GamificationState {
  catalog: CatalogItem[];
  leaderboard: LeaderboardEntry[];
  leaderboardPeriod: LeaderboardPeriod;
  myStanding: LeaderboardStanding | null;
  equippedTheme: CatalogItem | null;
  equippedMedal: CatalogItem | null;
  equippedFrame: CatalogItem | null;
  equippedTitle: CatalogItem | null;
  previewTheme: CatalogItem | null;
  rewardQueue: FloatingRewardNotification[];
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
}

const initialState: GamificationState = {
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

export const fetchCatalog = createAsyncThunk(
  'gamification/fetchCatalog',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/gamification/catalog');
      return response.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to fetch catalog';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const buyItem = createAsyncThunk(
  'gamification/buyItem',
  async (itemId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/gamification/shop/buy/${itemId}`);
      return { itemId, data: response.data };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Purchase failed';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const equipItem = createAsyncThunk(
  'gamification/equipItem',
  async (
    payload: {
      itemId: string;
      type: 'THEME' | 'MEDAL' | 'AVATAR_FRAME' | 'FRAME' | 'TITLE';
    },
    { rejectWithValue },
  ) => {
    try {
      const body: Record<string, string> = {};
      if (payload.type === 'THEME') body.themeId = payload.itemId;
      if (payload.type === 'MEDAL') body.medalId = payload.itemId;
      if (payload.type === 'AVATAR_FRAME' || payload.type === 'FRAME') {
        body.frameId = payload.itemId;
      }
      if (payload.type === 'TITLE') body.titleId = payload.itemId;

      const response = await api.patch('/gamification/equip', body);
      return { payload, data: response.data };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to equip item';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export type FetchLeaderboardParams =
  | string
  | { projectId?: string; period?: LeaderboardPeriod }
  | undefined;

export const fetchLeaderboard = createAsyncThunk(
  'gamification/fetchLeaderboard',
  async (arg: FetchLeaderboardParams, { rejectWithValue }) => {
    try {
      const params: Record<string, string> = {};
      if (typeof arg === 'string') {
        if (arg) params.projectId = arg;
      } else if (arg && typeof arg === 'object') {
        if (arg.projectId) params.projectId = arg.projectId;
        if (arg.period) params.period = arg.period;
      }

      const response = await api.get('/gamification/leaderboard', { params });
      return response.data as LeaderboardResponse | LeaderboardEntry[];
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to fetch leaderboard';
      return rejectWithValue(Array.isArray(msg) ? msg[0] : msg);
    }
  },
);

export const gamificationSlice = createSlice({
  name: 'gamification',
  initialState,
  reducers: {
    setPreviewTheme: (state, action: PayloadAction<CatalogItem | null>) => {
      state.previewTheme = action.payload;
    },
    clearPreviewTheme: (state) => {
      state.previewTheme = null;
    },
    equipLocalCosmetic: (
      state,
      action: PayloadAction<{ item: CatalogItem; type: 'AVATAR_FRAME' | 'TITLE' }>,
    ) => {
      const { item, type } = action.payload;
      if (type === 'AVATAR_FRAME') {
        state.equippedFrame = item;
      } else if (type === 'TITLE') {
        state.equippedTitle = item;
      }
      state.catalog = state.catalog.map((i) => {
        if (i.type === type) {
          return { ...i, isEquipped: i.id === item.id };
        }
        return i;
      });
    },
    queueRewardNotification: (
      state,
      action: PayloadAction<Omit<FloatingRewardNotification, 'id' | 'createdAt'>>,
    ) => {
      const notification: FloatingRewardNotification = {
        ...action.payload,
        id: `reward-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        createdAt: Date.now(),
      };
      state.rewardQueue.push(notification);
    },
    dismissRewardNotification: (state, action: PayloadAction<string>) => {
      state.rewardQueue = state.rewardQueue.filter((n) => n.id !== action.payload);
    },
    clearAllRewardNotifications: (state) => {
      state.rewardQueue = [];
    },
    setLeaderboardPeriod: (state, action: PayloadAction<LeaderboardPeriod>) => {
      state.leaderboardPeriod = action.payload;
    },
  },
  extraReducers: (builder) => {
    // fetchCatalog
    builder.addCase(fetchCatalog.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCatalog.fulfilled, (state, action) => {
      state.loading = false;
      state.catalog = action.payload;
   
      const equippedTh = action.payload.find(
        (i: CatalogItem) => i.type === 'THEME' && i.isEquipped,
      );
      if (equippedTh) state.equippedTheme = equippedTh;
      const equippedMed = action.payload.find(
        (i: CatalogItem) => i.type === 'MEDAL' && i.isEquipped,
      );
      if (equippedMed) state.equippedMedal = equippedMed;
      const equippedFr = action.payload.find(
        (i: CatalogItem) =>
          (i.type === 'AVATAR_FRAME' || i.type === 'FRAME') && i.isEquipped,
      );
      if (equippedFr) state.equippedFrame = equippedFr;
      const equippedTi = action.payload.find(
        (i: CatalogItem) => i.type === 'TITLE' && i.isEquipped,
      );
      if (equippedTi) state.equippedTitle = equippedTi;
    });
    builder.addCase(fetchCatalog.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // buyItem
    builder.addCase(buyItem.pending, (state) => {
      state.actionLoading = true;
    });
    builder.addCase(buyItem.fulfilled, (state, action) => {
      state.actionLoading = false;
      const index = state.catalog.findIndex((item) => item.id === action.payload.itemId);
      if (index !== -1) {
        state.catalog[index].isUnlocked = true;
      }
    });
    builder.addCase(buyItem.rejected, (state, action) => {
      state.actionLoading = false;
      state.error = action.payload as string;
    });

    // equipItem
    builder.addCase(equipItem.fulfilled, (state, action) => {
      const { itemId, type } = action.payload.payload;
      const item = state.catalog.find((i) => i.id === itemId);
      const isFrameSlot = type === 'AVATAR_FRAME' || type === 'FRAME';
      if (item) {
        if (type === 'THEME') {
          state.equippedTheme = item;
          state.previewTheme = null;
        } else if (type === 'MEDAL') {
          state.equippedMedal = item;
        } else if (isFrameSlot) {
          state.equippedFrame = item;
        } else if (type === 'TITLE') {
          state.equippedTitle = item;
        }
      }
      state.catalog = state.catalog.map((i) => {
        const sameSlot = isFrameSlot
          ? i.type === 'AVATAR_FRAME' || i.type === 'FRAME'
          : i.type === type;
        if (sameSlot) {
          return { ...i, isEquipped: i.id === itemId };
        }
        return i;
      });
    });

    // fetchLeaderboard
    builder.addCase(fetchLeaderboard.fulfilled, (state, action) => {
      const payload = action.payload as
        | LeaderboardEntry[]
        | Partial<LeaderboardResponse>
        | null
        | undefined;
      const arg = action.meta?.arg;
      const argPeriod =
        typeof arg === 'object' && arg?.period ? arg.period : undefined;

      if (Array.isArray(payload)) {
        state.leaderboard = payload;
        state.myStanding = null;
        if (argPeriod) {
          state.leaderboardPeriod = argPeriod;
        }
      } else if (payload && typeof payload === 'object') {
        state.leaderboard = Array.isArray(payload.entries)
          ? payload.entries
          : [];
        state.myStanding = payload.myStanding ?? null;
        if (payload.period === 'all' || payload.period === 'weekly') {
          state.leaderboardPeriod = payload.period;
        } else if (argPeriod) {
          state.leaderboardPeriod = argPeriod;
        }
      } else {
        state.leaderboard = [];
        state.myStanding = null;
      }
    });
  },
});

export const {
  setPreviewTheme,
  clearPreviewTheme,
  equipLocalCosmetic,
  queueRewardNotification,
  dismissRewardNotification,
  clearAllRewardNotifications,
  setLeaderboardPeriod,
} = gamificationSlice.actions;

export default gamificationSlice.reducer;
