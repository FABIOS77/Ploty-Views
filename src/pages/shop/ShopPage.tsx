import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Sparkles,
  Coins,
  Shield,
  Palette,
  Check,
  Lock,
  Trophy,
  Flame,
  Eye,
  Crown,
  Tag,
  CircleDot,
  FolderKanban,
} from 'lucide-react';
import { PlotyIcon } from '../../components/PlotyIcon';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchCatalog,
  buyItem,
  equipItem,
  fetchLeaderboard,
  setPreviewTheme,
  clearPreviewTheme,
  type CatalogItem,
  type LeaderboardPeriod,
  type LeagueTier,
} from '../../store/slices/gamificationSlice';
import { syncUserStats, fetchUserProfile } from '../../store/slices/authSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { resolveThemeTokens, applyThemeToDocument } from '../../common/fp/theme-resolver.fp';
import { BentoSpringCard } from '../../common/motion/BentoSpringCard';
import { StaggerContainer, StaggerItem } from '../../common/motion/StaggerList';
import { triggerDopamineConfetti } from '../../common/motion/confetti';
import { springConfig } from '../../common/motion/motion-skills';

const LEAGUE_META: Readonly<Record<LeagueTier, { label: string; icon: string }>> =
  Object.freeze({
    BRONZE: { label: 'Bronce', icon: 'solar:shield-star-bold-duotone' },
    SILVER: { label: 'Plata', icon: 'solar:shield-star-bold-duotone' },
    GOLD: { label: 'Oro', icon: 'solar:cup-star-bold-duotone' },
    DIAMOND: { label: 'Diamante', icon: 'solar:diamond-bold-duotone' },
    LEGEND: { label: 'Leyenda', icon: 'solar:crown-bold-duotone' },
  });

export const ShopPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    catalog,
    leaderboard,
    myStanding,
    leaderboardPeriod,
    previewTheme,
    actionLoading,
  } = useAppSelector((state) => state.gamification);
  const currentUser = useAppSelector((state) => state.auth.user);
  const projects = useAppSelector((state) => state.projects.projects);

  const [activeTab, setActiveTab] = useState<'themes' | 'medals' | 'cosmetics' | 'leaderboard'>('themes');
  const [leaderboardProjectId, setLeaderboardProjectId] = useState<string>('');
  const [period, setPeriod] = useState<LeaderboardPeriod>(leaderboardPeriod || 'all');

  useEffect(() => {
    dispatch(fetchCatalog());
    dispatch(fetchProjects());
    dispatch(fetchLeaderboard({ period: 'all' }));
  }, [dispatch]);

  const handleLeaderboardFilter = (projId: string, nextPeriod: LeaderboardPeriod = period) => {
    setLeaderboardProjectId(projId);
    setPeriod(nextPeriod);
    dispatch(
      fetchLeaderboard({
        projectId: projId || undefined,
        period: nextPeriod,
      }),
    );
  };

  const safeLeaderboard = useMemo(
    () => (Array.isArray(leaderboard) ? leaderboard : []),
    [leaderboard],
  );

  // Filter items by category
  const themesList = useMemo(
    () => catalog.filter((i) => i.type === 'THEME'),
    [catalog],
  );
  const medalsList = useMemo(
    () => catalog.filter((i) => i.type === 'MEDAL'),
    [catalog],
  );
  const cosmeticsList = useMemo(
    () =>
      catalog.filter(
        (i) => i.type === 'AVATAR_FRAME' || i.type === 'FRAME' || i.type === 'TITLE',
      ),
    [catalog],
  );

  const handleBuy = async (item: CatalogItem) => {
    if (!item.canAfford && (currentUser?.coins ?? 0) < item.costCoins) return;

    const res = await dispatch(buyItem(item.id));
    if (buyItem.fulfilled.match(res)) {
      triggerDopamineConfetti();
      if (currentUser) {
        dispatch(
          syncUserStats({
            coins: Math.max(0, (currentUser.coins || 0) - item.costCoins),
          }),
        );
      }
      dispatch(fetchCatalog());
    }
  };

  const handleEquip = async (item: CatalogItem) => {
    const validType = item.type as
      | 'THEME'
      | 'MEDAL'
      | 'AVATAR_FRAME'
      | 'FRAME'
      | 'TITLE';

    if (validType === 'THEME') {
      dispatch(clearPreviewTheme());
    }

    const res = await dispatch(
      equipItem({ itemId: item.id, type: validType }),
    );

    if (equipItem.fulfilled.match(res)) {
      if (validType === 'THEME') {
        dispatch(clearPreviewTheme());
        dispatch(syncUserStats({ equippedThemeId: item.id, equippedTheme: item }));
        const tokens = resolveThemeTokens(item);
        applyThemeToDocument(tokens);
      } else if (validType === 'MEDAL') {
        dispatch(syncUserStats({ equippedMedalId: item.id, equippedMedal: item }));
      } else if (validType === 'AVATAR_FRAME' || validType === 'FRAME') {
        dispatch(syncUserStats({ equippedFrameId: item.id, equippedFrame: item }));
      } else if (validType === 'TITLE') {
        dispatch(syncUserStats({ equippedTitleId: item.id, equippedTitle: item }));
      }
      dispatch(fetchCatalog());
      dispatch(fetchUserProfile());
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springConfig.tactile}
        className="bg-theme-card text-theme-text border border-theme-border p-6 sm:p-8 rounded-3xl shadow-tactile flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-2xl bg-theme-gold/15 border border-theme-gold/40 text-theme-text text-xs font-black uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-theme-gold" />
            <span>Tienda Gamificada, Vitrina & Salón de la Fama</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-theme-text">
            Personalización Extrema & Trofeos
          </h2>
          <p className="text-sm text-theme-text-secondary max-w-xl">
            Desbloquea y equipa temas de alto impacto visual, medallas holográficas, marcos de avatar pulsantes y títulos de honor.
          </p>
        </div>

        {/* 4 Animated Tabs */}
        <div className="flex items-center gap-1.5 bg-theme-elevated p-1.5 rounded-2xl border border-theme-border flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('themes')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'themes'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Temas</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('medals')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'medals'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Medallas</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cosmetics')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'cosmetics'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Marcos & Títulos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('leaderboard')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Ranking</span>
          </button>
        </div>
      </motion.div>

      {/* 1. THEMES TAB (with Live Preview mode) */}
      {activeTab === 'themes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-theme-text-secondary px-2">
            <span>
              Haz clic en &quot;Previsualizar Tema&quot; para probar el tema en toda la aplicación antes de comprar.
            </span>
            {previewTheme && (
              <button
                type="button"
                onClick={() => dispatch(clearPreviewTheme())}
                className="text-theme-accent hover:underline font-black cursor-pointer"
              >
                Cancelar Previsualización
              </button>
            )}
          </div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {themesList.map((item) => {
              const userLevel = currentUser?.level || 1;
              const userCoins = currentUser?.coins || 0;
              const levelLocked = userLevel < item.unlockLevel;
              const cannotAfford = userCoins < item.costCoins && !item.isUnlocked;
              const isPreviewing = previewTheme?.code === item.code;

              return (
                <StaggerItem key={item.id}>
                  <BentoSpringCard
                    className={`p-6 rounded-3xl shadow-tactile border-2 flex flex-col justify-between h-full transition-all bg-theme-card text-theme-text ${
                      isPreviewing
                        ? 'border-theme-primary shadow-neon'
                        : item.isEquipped
                          ? 'border-theme-accent'
                          : 'border-theme-border hover:border-theme-primary/60'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Theme Badge */}
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-elevated text-theme-text border border-theme-border">
                          <Palette className="w-3.5 h-3.5 text-theme-primary" />
                          TEMA
                        </span>

                        {item.isEquipped ? (
                          <span className="flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-accent/15 text-theme-accent border border-theme-accent/40">
                            <Check className="w-3 h-3" /> Equipado
                          </span>
                        ) : item.isUnlocked ? (
                          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-primary/15 text-theme-primary border border-theme-primary/30">
                            Desbloqueado
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-black text-theme-gold">
                            <Coins className="w-4 h-4" /> {item.costCoins}
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="font-black text-base leading-snug text-theme-text">
                          {item.name}
                        </h4>
                        <p className="text-xs text-theme-text-secondary line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      </div>

                      {/* Level Requirement */}
                      {levelLocked && !item.isUnlocked && (
                        <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-theme-elevated border border-theme-border text-xs font-bold text-theme-text-secondary">
                          <Lock className="w-3.5 h-3.5 text-theme-accent shrink-0" />
                          <span>Requiere Nivel {item.unlockLevel}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions: Live Preview + Buy/Equip */}
                    <div className="mt-5 pt-4 border-t border-theme-border space-y-2">
                      <button
                        type="button"
                        onClick={() => dispatch(setPreviewTheme(item))}
                        className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                          isPreviewing
                            ? 'bg-theme-primary text-theme-text-inverse border-theme-primary'
                            : 'bg-theme-elevated text-theme-text border-theme-border hover:border-theme-primary/50'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isPreviewing ? 'Viendo Ahora' : 'Previsualizar Tema'}</span>
                      </button>

                      {item.isEquipped ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2.5 rounded-2xl bg-theme-elevated text-theme-text-muted border border-theme-border font-black text-xs cursor-default"
                        >
                          En Uso
                        </button>
                      ) : item.isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => handleEquip(item)}
                          disabled={actionLoading}
                          className="w-full py-2.5 rounded-2xl bg-theme-primary hover:opacity-90 text-theme-text-inverse font-black text-xs shadow-tactile-sm transition-all cursor-pointer disabled:opacity-50"
                        >
                          Equipar Tema
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBuy(item)}
                          disabled={levelLocked || cannotAfford || actionLoading}
                          className={`w-full py-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-tactile-sm transition-all ${
                            levelLocked || cannotAfford
                              ? 'bg-theme-elevated text-theme-text-muted border border-theme-border cursor-not-allowed opacity-70'
                              : 'bg-theme-gold/20 hover:bg-theme-gold/30 text-theme-text border-2 border-theme-gold cursor-pointer'
                          }`}
                        >
                          <Coins className="w-4 h-4 text-theme-gold" />
                          <span>Comprar ({item.costCoins})</span>
                        </button>
                      )}
                    </div>
                  </BentoSpringCard>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      )}

      {/* 2. MEDALS TAB (Holographic Tilt Effect) */}
      {activeTab === 'medals' && (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {medalsList.map((item) => {
            const userLevel = currentUser?.level || 1;
            const userCoins = currentUser?.coins || 0;
            const levelLocked = userLevel < item.unlockLevel;
            const cannotAfford = userCoins < item.costCoins && !item.isUnlocked;

            return (
              <StaggerItem key={item.id}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.03 }}
                  transition={springConfig.tactile}
                  className={`p-6 rounded-3xl shadow-tactile border-2 flex flex-col justify-between h-full bg-theme-card text-theme-text relative overflow-hidden group ${
                    item.isEquipped
                      ? 'border-theme-gold shadow-gold-glow'
                      : 'border-theme-border hover:border-theme-primary'
                  }`}
                >
                  {/* Holographic light sweep line on hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-theme-primary/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

                  <div className="space-y-4">
                    {/* Medal Tier Pill */}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-gold/15 text-theme-text border border-theme-gold/40">
                        <Shield className="w-3.5 h-3.5 text-theme-gold" />
                        {item.metadata?.tier || 'MEDAL'}
                      </span>

                      {item.isEquipped ? (
                        <span className="flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-accent/15 text-theme-accent border border-theme-accent/40">
                          <Check className="w-3 h-3" /> Equipada
                        </span>
                      ) : item.isUnlocked ? (
                        <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-primary/15 text-theme-primary border border-theme-primary/30">
                          Desbloqueada
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-black text-theme-gold">
                          <Coins className="w-4 h-4" /> {item.costCoins}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-theme-elevated flex items-center justify-center text-theme-gold flex-shrink-0 shadow-sm border border-theme-gold/40">
                        <PlotyIcon
                          name={item.metadata?.icon || 'solar:cup-star-bold-duotone'}
                          size={26}
                        />
                      </div>
                      <div>
                        <h4 className="font-black text-base leading-snug text-theme-text">
                          {item.name}
                        </h4>
                        <p className="text-xs text-theme-text-secondary line-clamp-2 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {levelLocked && !item.isUnlocked && (
                      <div className="flex items-center gap-2 p-2 rounded-xl bg-theme-elevated border border-theme-border text-xs font-bold text-theme-text-secondary">
                        <Lock className="w-3.5 h-3.5 text-theme-accent shrink-0" />
                        <span>Nivel requerido: {item.unlockLevel}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-theme-border">
                    {item.isEquipped ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 rounded-2xl bg-theme-elevated text-theme-text-muted border border-theme-border font-black text-xs cursor-default"
                      >
                        Equipada en HUD
                      </button>
                    ) : item.isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => handleEquip(item)}
                        disabled={actionLoading}
                        className="w-full py-2.5 rounded-2xl bg-theme-primary hover:opacity-90 text-theme-text-inverse font-black text-xs shadow-tactile-sm transition-all cursor-pointer disabled:opacity-50"
                      >
                        Equipar Medalla
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuy(item)}
                        disabled={levelLocked || cannotAfford || actionLoading}
                        className={`w-full py-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-tactile-sm transition-all ${
                          levelLocked || cannotAfford
                            ? 'bg-theme-elevated text-theme-text-muted border border-theme-border cursor-not-allowed opacity-70'
                            : 'bg-theme-gold/20 hover:bg-theme-gold/30 text-theme-text border-2 border-theme-gold cursor-pointer'
                        }`}
                      >
                        <Coins className="w-4 h-4 text-theme-gold" />
                        <span>Desbloquear por {item.costCoins}</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* 3. COSMETICS TAB: AVATAR FRAMES & TITLES */}
      {activeTab === 'cosmetics' && (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cosmeticsList.map((item) => {
            const isFrame = item.type === 'AVATAR_FRAME' || item.type === 'FRAME';
            const userLevel = currentUser?.level || 1;
            const userCoins = currentUser?.coins || 0;
            const levelLocked = userLevel < item.unlockLevel;
            const cannotAfford = userCoins < item.costCoins && !item.isUnlocked;

            return (
              <StaggerItem key={item.id}>
                <BentoSpringCard className="p-6 rounded-3xl shadow-tactile border-2 border-theme-border hover:border-theme-primary/60 bg-theme-card text-theme-text flex flex-col justify-between h-full">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-accent/15 text-theme-accent border border-theme-accent/30">
                        {isFrame ? (
                          <CircleDot className="w-3.5 h-3.5" />
                        ) : (
                          <Tag className="w-3.5 h-3.5" />
                        )}
                        {isFrame ? 'Marco de Avatar' : 'Título'}
                      </span>

                      {item.isEquipped ? (
                        <span className="flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-accent/15 text-theme-accent border border-theme-accent/30">
                          <Check className="w-3 h-3" /> Equipado
                        </span>
                      ) : item.isUnlocked ? (
                        <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-xl bg-theme-primary/15 text-theme-primary border border-theme-primary/30">
                          Desbloqueado
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-black text-theme-gold">
                          <Coins className="w-4 h-4" /> {item.costCoins}
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-black text-base text-theme-text">{item.name}</h4>
                      <p className="text-xs text-theme-text-secondary line-clamp-2 mt-1">
                        {item.description}
                      </p>
                    </div>

                    {/* Preview box */}
                    <div className="p-4 rounded-2xl bg-theme-elevated border border-theme-border flex items-center justify-center gap-3">
                      {isFrame ? (
                        <div className="p-1 rounded-full bg-gradient-to-tr from-theme-primary via-theme-accent to-theme-gold shadow-neon animate-pulse">
                          <div className="w-10 h-10 rounded-full bg-theme-card text-theme-text border border-theme-border flex items-center justify-center font-black text-xs">
                            {currentUser?.username.slice(0, 2).toUpperCase() || 'PL'}
                          </div>
                        </div>
                      ) : (
                        <span className="px-3 py-1 rounded-xl bg-theme-gold/20 text-theme-text font-black text-xs uppercase tracking-wider border border-theme-gold">
                          {item.metadata?.badgeText || item.name}
                        </span>
                      )}
                    </div>

                    {levelLocked && !item.isUnlocked && (
                      <div className="flex items-center gap-2 p-2 rounded-xl bg-theme-elevated border border-theme-border text-xs font-bold text-theme-text-secondary">
                        <Lock className="w-3.5 h-3.5 text-theme-accent shrink-0" />
                        <span>Nivel requerido: {item.unlockLevel}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-theme-border">
                    {item.isEquipped ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-2.5 rounded-2xl bg-theme-elevated text-theme-text-muted border border-theme-border font-black text-xs cursor-default"
                      >
                        En Uso Actualmente
                      </button>
                    ) : item.isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => handleEquip(item)}
                        disabled={actionLoading}
                        className="w-full py-2.5 rounded-2xl bg-theme-primary hover:opacity-90 text-theme-text-inverse font-black text-xs shadow-tactile-sm transition-all cursor-pointer disabled:opacity-50"
                      >
                        Equipar {isFrame ? 'Marco' : 'Título'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuy(item)}
                        disabled={levelLocked || cannotAfford || actionLoading}
                        className={`w-full py-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-tactile-sm transition-all ${
                          levelLocked || cannotAfford
                            ? 'bg-theme-elevated text-theme-text-muted border border-theme-border cursor-not-allowed opacity-70'
                            : 'bg-theme-gold/20 hover:bg-theme-gold/30 text-theme-text border-2 border-theme-gold cursor-pointer'
                        }`}
                      >
                        <Coins className="w-4 h-4 text-theme-gold" />
                        <span>Desbloquear por {item.costCoins}</span>
                      </button>
                    )}
                  </div>
                </BentoSpringCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* 4. LEADERBOARD TAB (Global, Period & Project Filter) */}
      {activeTab === 'leaderboard' && (
        <div className="bg-theme-card text-theme-text border border-theme-border rounded-3xl shadow-tactile p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-theme-border">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-theme-gold/15 border border-theme-gold/40 flex items-center justify-center text-theme-gold shrink-0">
                <PlotyIcon name="solar:cup-star-bold-duotone" size={26} />
              </div>
              <div>
                <h3 className="text-xl font-black text-theme-text">Salón de la Fama Ploty</h3>
                <p className="text-xs text-theme-text-secondary">
                  Ranking oficial clasificado por experiencia acumulada y consistencia de rachas.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Period Toggle */}
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-theme-elevated border border-theme-border">
                <button
                  type="button"
                  onClick={() => handleLeaderboardFilter(leaderboardProjectId, 'all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    period === 'all'
                      ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                      : 'text-theme-text-secondary hover:text-theme-text'
                  }`}
                >
                  Histórico
                </button>
                <button
                  type="button"
                  onClick={() => handleLeaderboardFilter(leaderboardProjectId, 'weekly')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    period === 'weekly'
                      ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                      : 'text-theme-text-secondary hover:text-theme-text'
                  }`}
                >
                  Semanal
                </button>
              </div>

              {/* Filter by Project */}
              <div className="flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-theme-text-muted" />
                <select
                  value={leaderboardProjectId}
                  onChange={(e) => handleLeaderboardFilter(e.target.value, period)}
                  className="px-3 py-2 rounded-xl bg-theme-elevated border border-theme-border text-theme-text text-xs font-bold focus:outline-none focus:border-theme-primary"
                >
                  <option value="">Ranking Global (Todos)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* My Standing Highlight */}
          {myStanding && (
            <div className="p-4 rounded-2xl bg-theme-primary/10 border border-theme-primary/30 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 rounded-xl bg-theme-primary text-theme-text-inverse font-black text-sm">
                  #{myStanding.rank}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-theme-text">
                      Tu Posición Actual
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-theme-gold/20 border border-theme-gold/50 text-[10px] font-black text-theme-text">
                      <PlotyIcon
                        name={LEAGUE_META[myStanding.league]?.icon || 'solar:shield-star-bold-duotone'}
                        size={12}
                        className="text-theme-gold"
                      />
                      <span>Liga {LEAGUE_META[myStanding.league]?.label || myStanding.league}</span>
                    </span>
                  </div>
                  <p className="text-xs text-theme-text-secondary mt-0.5">
                    {myStanding.rivalUsername && myStanding.xpToNextRank > 0
                      ? `A ${myStanding.xpToNextRank.toLocaleString()} XP de superar a ${myStanding.rivalUsername}`
                      : 'Liderando tu división en este periodo'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-sm font-black text-theme-primary">
                <Sparkles className="w-4 h-4" />
                <span>{myStanding.xp.toLocaleString()} XP</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {safeLeaderboard.length > 0 ? (
              safeLeaderboard.map((player, idx) => {
                const rankColor =
                  idx === 0
                    ? 'bg-theme-gold/25 text-theme-text border border-theme-gold shadow-gold-glow'
                    : idx === 1
                      ? 'bg-theme-primary/20 text-theme-primary border border-theme-primary/40'
                      : idx === 2
                        ? 'bg-theme-accent/20 text-theme-accent border border-theme-accent/40'
                        : 'bg-theme-elevated text-theme-text-secondary border border-theme-border';

                const leagueInfo = player.league ? LEAGUE_META[player.league] : null;

                return (
                  <div
                    key={player.id || player.userId || idx}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                      player.id === currentUser?.id
                        ? 'border-2 border-theme-primary bg-theme-primary/10'
                        : 'border-theme-border bg-theme-elevated/60'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center flex-shrink-0 shadow-sm ${rankColor}`}
                      >
                        #{player.rank || idx + 1}
                      </span>

                      <div className="flex items-center gap-3">
                        {player.avatarUrl ? (
                          <img
                            src={player.avatarUrl}
                            alt={player.username}
                            className="w-10 h-10 rounded-full object-cover border border-theme-border"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-theme-primary/20 text-theme-primary font-black text-sm flex items-center justify-center">
                            {player.username.slice(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-black text-sm text-theme-text">
                              {player.username}
                            </p>
                            {player.id === currentUser?.id && (
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-theme-primary text-theme-text-inverse">
                                Tú
                              </span>
                            )}
                            {leagueInfo && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-theme-card border border-theme-border text-theme-text-secondary">
                                <PlotyIcon
                                  name={leagueInfo.icon}
                                  size={12}
                                  className="text-theme-gold"
                                />
                                <span>{leagueInfo.label}</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-bold text-theme-text-muted">
                            Nivel {player.level}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-theme-accent text-xs font-black">
                        <Flame className="w-4 h-4" />
                        <span>{player.currentStreak || 0}d</span>
                      </div>

                      <div className="flex items-center gap-1 text-theme-primary text-xs font-black min-w-[80px] justify-end">
                        <Sparkles className="w-4 h-4" />
                        <span>{player.xp.toLocaleString()} XP</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-xs text-theme-text-muted">
                No hay usuarios clasificados en este filtro.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
