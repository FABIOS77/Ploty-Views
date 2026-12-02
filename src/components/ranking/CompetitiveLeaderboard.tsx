import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, RefreshCw } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchLeaderboard,
  setLeaderboardPeriod,
  type LeaderboardEntry,
  type LeaderboardPeriod,
  type LeaderboardStanding,
  type LeagueTier,
} from '../../store/slices/gamificationSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { PlotyIcon } from '../PlotyIcon';
import { PodiumFireEffect } from './PodiumFireEffect';

export interface CompetitiveLeaderboardProps {
  compact?: boolean;
}

export interface LeagueVisualMeta {
  readonly tier: LeagueTier;
  readonly label: string;
  readonly thresholdLabel: string;
  readonly minXp: number;
  readonly icon: string;
  readonly badgeClass: string;
  readonly iconClass: string;
}

export const LEAGUE_TIERS_LIST: readonly LeagueVisualMeta[] = Object.freeze([
  {
    tier: 'BRONZE',
    label: 'Bronce',
    thresholdLabel: '< 150 XP',
    minXp: 0,
    icon: 'solar:shield-star-bold-duotone',
    badgeClass: 'bg-theme-primary/15 text-theme-primary border-theme-primary/35',
    iconClass: 'text-theme-primary',
  },
  {
    tier: 'SILVER',
    label: 'Plata',
    thresholdLabel: '150+ XP',
    minXp: 150,
    icon: 'solar:medal-star-bold-duotone',
    badgeClass: 'bg-theme-elevated text-theme-text-secondary border-theme-border',
    iconClass: 'text-theme-text-secondary',
  },
  {
    tier: 'GOLD',
    label: 'Oro',
    thresholdLabel: '450+ XP',
    minXp: 450,
    icon: 'solar:medal-ribbons-star-bold-duotone',
    badgeClass: 'bg-theme-gold/15 text-theme-gold border-theme-gold/40',
    iconClass: 'text-theme-gold',
  },
  {
    tier: 'DIAMOND',
    label: 'Diamante',
    thresholdLabel: '900+ XP',
    minXp: 900,
    icon: 'solar:diamond-bold-duotone',
    badgeClass: 'bg-theme-accent/15 text-theme-accent border-theme-accent/40',
    iconClass: 'text-theme-accent',
  },
  {
    tier: 'LEGEND',
    label: 'Leyenda',
    thresholdLabel: '1,500+ XP',
    minXp: 1500,
    icon: 'solar:crown-bold-duotone',
    badgeClass: 'bg-theme-gold/20 text-theme-gold border-theme-gold/55',
    iconClass: 'text-theme-gold',
  },
]);

export const LEAGUE_METADATA: Readonly<Record<LeagueTier, LeagueVisualMeta>> = Object.freeze({
  BRONZE: LEAGUE_TIERS_LIST[0],
  SILVER: LEAGUE_TIERS_LIST[1],
  GOLD: LEAGUE_TIERS_LIST[2],
  DIAMOND: LEAGUE_TIERS_LIST[3],
  LEGEND: LEAGUE_TIERS_LIST[4],
});

export const resolveLeagueFromXp = (xp: number): LeagueTier => {
  if (xp >= 1500) return 'LEGEND';
  if (xp >= 900) return 'DIAMOND';
  if (xp >= 450) return 'GOLD';
  if (xp >= 150) return 'SILVER';
  return 'BRONZE';
};

const getInitials = (username?: string): string => {
  if (!username) return 'PL';
  const cleaned = username.trim();
  if (!cleaned) return 'PL';
  const parts = cleaned.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};

const isCurrentUserEntry = (entry: LeaderboardEntry, userId?: string): boolean => {
  if (!userId) return false;
  return entry.id === userId || entry.userId === userId;
};

interface AvatarDisplayProps {
  avatarUrl?: string | null;
  username: string;
  sizeClass?: string;
  textSizeClass?: string;
  highlight?: boolean;
}

const AvatarDisplay: React.FC<AvatarDisplayProps> = ({
  avatarUrl,
  username,
  sizeClass = 'h-10 w-10',
  textSizeClass = 'text-xs',
  highlight = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const borderClass = highlight ? 'border-theme-primary' : 'border-theme-border';

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={username}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} shrink-0 rounded-full border-2 object-cover ${borderClass}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} ${textSizeClass} flex shrink-0 items-center justify-center rounded-full border-2 bg-theme-elevated font-bold tracking-wide text-theme-text ${borderClass}`}
    >
      {getInitials(username)}
    </div>
  );
};

export interface LeagueBadgeProps {
  league: LeagueTier;
  size?: 'sm' | 'md';
}

export const LeagueBadge: React.FC<LeagueBadgeProps> = ({ league, size = 'sm' }) => {
  const meta = LEAGUE_METADATA[league] ?? LEAGUE_METADATA.BRONZE;
  const paddingClass = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';
  const iconSize = size === 'md' ? 15 : 13;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold whitespace-nowrap ${paddingClass} ${meta.badgeClass}`}
    >
      <PlotyIcon name={meta.icon} size={iconSize} className={meta.iconClass} />
      <span>{meta.label}</span>
    </span>
  );
};

interface PodiumVisualConfig {
  readonly orderClass: string;
  readonly icon: string;
  readonly iconClass: string;
  readonly rankBadgeClass: string;
  readonly cardPaddingClass: string;
  readonly elevationClass: string;
  readonly avatarSizeClass: string;
}

const PODIUM_CONFIG: Readonly<Record<1 | 2 | 3, PodiumVisualConfig>> = Object.freeze({
  1: {
    orderClass: 'md:order-2',
    icon: 'solar:crown-bold-duotone',
    iconClass: 'text-theme-gold',
    rankBadgeClass: 'bg-theme-gold/20 text-theme-gold border-theme-gold/50',
    cardPaddingClass: 'px-4 py-6 md:py-7',
    elevationClass: 'md:-translate-y-2',
    avatarSizeClass: 'h-16 w-16',
  },
  2: {
    orderClass: 'md:order-1',
    icon: 'solar:medal-ribbons-star-bold-duotone',
    iconClass: 'text-theme-accent',
    rankBadgeClass: 'bg-theme-accent/15 text-theme-accent border-theme-accent/40',
    cardPaddingClass: 'px-4 py-5',
    elevationClass: '',
    avatarSizeClass: 'h-14 w-14',
  },
  3: {
    orderClass: 'md:order-3',
    icon: 'solar:medal-star-bold-duotone',
    iconClass: 'text-theme-primary',
    rankBadgeClass: 'bg-theme-primary/15 text-theme-primary border-theme-primary/40',
    cardPaddingClass: 'px-4 py-5',
    elevationClass: '',
    avatarSizeClass: 'h-14 w-14',
  },
});

const LeaderboardSkeleton: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className={compact ? 'space-y-4' : 'space-y-6'} aria-busy="true" aria-label="Cargando ranking">
    <div className="h-20 animate-pulse rounded-2xl border border-theme-border bg-theme-card" />
    <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-3">
      <div className="h-52 animate-pulse rounded-2xl border border-theme-border bg-theme-card md:order-1" />
      <div className="h-60 animate-pulse rounded-2xl border border-theme-border bg-theme-card md:order-2" />
      <div className="h-48 animate-pulse rounded-2xl border border-theme-border bg-theme-card md:order-3" />
    </div>
    <div className="space-y-2.5">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="h-14 animate-pulse rounded-xl border border-theme-border bg-theme-card"
        />
      ))}
    </div>
  </div>
);

export const CompetitiveLeaderboard: React.FC<CompetitiveLeaderboardProps> = ({
  compact = false,
}) => {
  const dispatch = useAppDispatch();
  const prefersReducedMotion = useReducedMotion();

  const { leaderboard, leaderboardPeriod, myStanding, loading } = useAppSelector(
    (state) => state.gamification,
  );
  const { projects } = useAppSelector((state) => state.projects);
  const { user } = useAppSelector((state) => state.auth);

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [isFetchingLeaderboard, setIsFetchingLeaderboard] = useState<boolean>(false);
  const projectsRequestedRef = useRef<boolean>(false);

  useEffect(() => {
    if (projects.length === 0 && !projectsRequestedRef.current) {
      projectsRequestedRef.current = true;
      dispatch(fetchProjects());
    }
  }, [dispatch, projects.length]);

  useEffect(() => {
    let isActive = true;
    setIsFetchingLeaderboard(true);

    const request = dispatch(
      fetchLeaderboard({
        period: leaderboardPeriod,
        projectId: selectedProjectId || undefined,
      }),
    );

    Promise.resolve(request).finally(() => {
      if (isActive) {
        setIsFetchingLeaderboard(false);
      }
    });

    return () => {
      isActive = false;
    };
  }, [dispatch, leaderboardPeriod, selectedProjectId]);

  const handlePeriodChange = (period: LeaderboardPeriod) => {
    if (period !== leaderboardPeriod) {
      dispatch(setLeaderboardPeriod(period));
    }
  };

  const effectiveStanding: LeaderboardStanding | null = useMemo(() => {
    if (myStanding) return myStanding;
    if (!user?.id || leaderboard.length === 0) return null;

    const myIndex = leaderboard.findIndex((entry) => isCurrentUserEntry(entry, user.id));
    if (myIndex === -1) return null;

    const me = leaderboard[myIndex];
    const above = myIndex > 0 ? leaderboard[myIndex - 1] : null;
    const xpDiff = above ? Math.max(0, above.xp - me.xp + 1) : 0;

    return {
      rank: me.rank || myIndex + 1,
      league: me.league ?? resolveLeagueFromXp(me.xp),
      xp: me.xp,
      xpToNextRank: xpDiff,
      rivalUsername: above ? above.username : null,
    };
  }, [myStanding, user?.id, leaderboard]);

  const podiumEntries = useMemo(() => leaderboard.slice(0, 3), [leaderboard]);
  const restEntries = useMemo(() => leaderboard.slice(3), [leaderboard]);

  const proximityPercent = useMemo(() => {
    if (!effectiveStanding) return 0;
    if (effectiveStanding.rank === 1) return 100;
    if (!effectiveStanding.rivalUsername || effectiveStanding.xpToNextRank <= 0) return 100;

    const targetXp = effectiveStanding.xp + effectiveStanding.xpToNextRank;
    if (targetXp <= 0) return 50;
    return Math.min(95, Math.max(10, Math.round((effectiveStanding.xp / targetXp) * 100)));
  }, [effectiveStanding]);

  const showInitialSkeleton = (loading || isFetchingLeaderboard) && leaderboard.length === 0;

  return (
    <section
      aria-label="Clasificación competitiva"
      className={compact ? 'space-y-4' : 'space-y-6'}
    >
      {/* Fair Competition Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-theme-border bg-theme-card p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        {/* Period Segmented Toggle */}
        <div
          role="tablist"
          aria-label="Período del ranking"
          className="inline-flex rounded-xl border border-theme-border bg-theme-elevated p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={leaderboardPeriod === 'weekly'}
            onClick={() => handlePeriodChange('weekly')}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:flex-none sm:text-sm ${
              leaderboardPeriod === 'weekly'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text'
            }`}
          >
            <PlotyIcon name="solar:calendar-bold-duotone" size={16} />
            <span>Semanal (Últimos 7 días)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={leaderboardPeriod === 'all'}
            onClick={() => handlePeriodChange('all')}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:flex-none sm:text-sm ${
              leaderboardPeriod === 'all'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text'
            }`}
          >
            <PlotyIcon name="solar:globe-bold-duotone" size={16} />
            <span>Histórico (Global)</span>
          </button>
        </div>

        {/* Project Filter Selector + Subtle Sync Indicator */}
        <div className="flex items-center gap-2">
          {isFetchingLeaderboard && leaderboard.length > 0 && (
            <span
              className="inline-flex items-center gap-1.5 text-xs text-theme-text-muted"
              aria-live="polite"
            >
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-theme-primary" />
              <span className="hidden sm:inline">Actualizando</span>
            </span>
          )}
          <div className="relative flex-1 sm:w-60 sm:flex-none">
            <PlotyIcon
              name="solar:folder-with-files-bold-duotone"
              size={17}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-theme-primary"
            />
            <select
              aria-label="Filtrar ranking por proyecto"
              value={selectedProjectId}
              onChange={(event) => setSelectedProjectId(event.target.value)}
              className="w-full appearance-none rounded-xl border border-theme-border bg-theme-elevated py-2 pr-9 pl-9 text-xs font-medium text-theme-text transition-colors focus:border-theme-primary focus:outline-none sm:text-sm"
            >
              <option value="">Ranking Global</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-theme-text-muted"
            />
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {showInitialSkeleton ? (
        <LeaderboardSkeleton compact={compact} />
      ) : leaderboard.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-theme-border bg-theme-card px-6 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-theme-border bg-theme-elevated text-theme-gold">
            <PlotyIcon name="solar:cup-star-bold-duotone" size={30} />
          </div>
          <h3 className="text-base font-bold text-theme-text">
            Aún no hay competidores en este tablero
          </h3>
          <p className="mt-1 max-w-md text-sm text-theme-text-secondary">
            {leaderboardPeriod === 'weekly'
              ? 'Completa una actividad esta semana para inaugurar el podio semanal y comenzar tu ascenso en las ligas.'
              : 'Completa tus primeras actividades o selecciona otro proyecto para visualizar la clasificación.'}
          </p>
        </div>
      ) : (
        <>
          {/* Direct Rival Standing Banner */}
          {effectiveStanding && (
            <div className="rounded-2xl border border-theme-primary/35 bg-theme-card p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                      effectiveStanding.rank === 1
                        ? 'border-theme-gold/50 bg-theme-gold/15 text-theme-gold'
                        : 'border-theme-primary/40 bg-theme-primary/15 text-theme-primary'
                    }`}
                  >
                    <PlotyIcon
                      name={
                        effectiveStanding.rank === 1
                          ? 'solar:crown-bold-duotone'
                          : 'solar:target-bold-duotone'
                      }
                      size={24}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-theme-primary/40 bg-theme-primary/15 px-2.5 py-0.5 text-xs font-bold text-theme-primary">
                        #{effectiveStanding.rank}
                      </span>
                      <LeagueBadge league={effectiveStanding.league} size="md" />
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-theme-text-secondary">
                        <PlotyIcon
                          name="solar:bolt-bold-duotone"
                          size={14}
                          className="text-theme-gold"
                        />
                        {effectiveStanding.xp.toLocaleString()} XP
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-theme-text sm:text-base">
                      {effectiveStanding.rank === 1
                        ? 'Lideras el tablero en #1 — Mantén tu ritmo saludable'
                        : effectiveStanding.rivalUsername && effectiveStanding.xpToNextRank > 0
                          ? `Estás en #${effectiveStanding.rank} — Te faltan ${effectiveStanding.xpToNextRank} XP para superar a @${effectiveStanding.rivalUsername}`
                          : `Estás en #${effectiveStanding.rank} — Sigue sumando XP a tu ritmo saludable`}
                    </p>
                  </div>
                </div>

                {effectiveStanding.rank > 1 &&
                  effectiveStanding.rivalUsername &&
                  effectiveStanding.xpToNextRank > 0 && (
                    <div className="shrink-0 text-left sm:text-right">
                      <span className="text-xs font-medium text-theme-text-muted">
                        Proximidad al siguiente puesto
                      </span>
                      <div className="text-sm font-bold text-theme-primary">
                        {proximityPercent}%
                      </div>
                    </div>
                  )}
              </div>

              {/* Animated Proximity Bar */}
              <div className="mt-3.5">
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-theme-border bg-theme-elevated">
                  <motion.div
                    className={`h-full origin-left rounded-full will-change-transform ${
                      effectiveStanding.rank === 1 ? 'bg-theme-gold' : 'bg-theme-primary'
                    }`}
                    initial={prefersReducedMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: proximityPercent / 100 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.65, ease: 'easeOut' }
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* Top 3 Visual Podium */}
          {podiumEntries.length > 0 && (
            <div className="grid grid-cols-1 items-end gap-5 pt-2 md:grid-cols-3">
              {podiumEntries.map((entry, idx) => {
                const slotRank = (idx + 1) as 1 | 2 | 3;
                const displayRank = entry.rank || slotRank;
                const config = PODIUM_CONFIG[slotRank];
                const isMe = isCurrentUserEntry(entry, user?.id);
                const entryLeague: LeagueTier = entry.league ?? resolveLeagueFromXp(entry.xp);
                const singleCenterClass =
                  podiumEntries.length === 1 && slotRank === 1 ? 'md:col-start-2' : '';

                return (
                  <div
                    key={entry.id || entry.userId || `podium-${slotRank}`}
                    className={`${config.orderClass} ${singleCenterClass} ${config.elevationClass}`}
                  >
                    <PodiumFireEffect rank={slotRank}>
                      <div
                        className={`flex flex-col items-center text-center ${config.cardPaddingClass} ${
                          isMe ? 'rounded-2xl bg-theme-primary/5' : ''
                        }`}
                      >
                        {/* Top Rank Crown / Medal + Position Pill */}
                        <div className="mb-3 flex items-center gap-2">
                          <PlotyIcon
                            name={config.icon}
                            size={slotRank === 1 ? 26 : 22}
                            className={config.iconClass}
                          />
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${config.rankBadgeClass}`}
                          >
                            #{displayRank}
                          </span>
                        </div>

                        {/* Avatar */}
                        <AvatarDisplay
                          avatarUrl={entry.avatarUrl}
                          username={entry.username}
                          sizeClass={config.avatarSizeClass}
                          textSizeClass={slotRank === 1 ? 'text-base' : 'text-sm'}
                          highlight={isMe}
                        />

                        {/* Name + "Tú" Badge */}
                        <div className="mt-3 flex max-w-full flex-wrap items-center justify-center gap-1.5">
                          <h3 className="truncate text-base font-bold text-theme-text">
                            {entry.username}
                          </h3>
                          {isMe && (
                            <span className="rounded-full bg-theme-primary px-2 py-0.5 text-[10px] font-bold tracking-wide text-theme-text-inverse uppercase">
                              Tú
                            </span>
                          )}
                        </div>

                        {/* League Badge */}
                        <div className="mt-1.5">
                          <LeagueBadge league={entryLeague} size="sm" />
                        </div>

                        {/* Period XP Highlight */}
                        <div className="mt-4 w-full rounded-xl border border-theme-border bg-theme-elevated px-3 py-2.5">
                          <div className="flex items-center justify-center gap-1 text-lg font-extrabold text-theme-text">
                            <PlotyIcon
                              name="solar:bolt-bold-duotone"
                              size={18}
                              className="text-theme-gold"
                            />
                            <span>{entry.xp.toLocaleString()} XP</span>
                          </div>

                          {/* Level & Streak Row */}
                          <div className="mt-1.5 flex items-center justify-center gap-3 text-xs font-medium text-theme-text-secondary">
                            <span className="inline-flex items-center gap-1">
                              <PlotyIcon
                                name="solar:star-shine-bold-duotone"
                                size={14}
                                className="text-theme-accent"
                              />
                              Nv. {entry.level}
                            </span>
                            <span aria-hidden="true" className="text-theme-border">
                              |
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <PlotyIcon
                                name="solar:fire-bold-duotone"
                                size={15}
                                className="text-theme-gold"
                              />
                              {entry.currentStreak}d
                            </span>
                          </div>
                        </div>
                      </div>
                    </PodiumFireEffect>
                  </div>
                );
              })}
            </div>
          )}

          {/* Competitors #4 and Beyond */}
          {restEntries.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-theme-border bg-theme-card">
              <div className="flex items-center justify-between border-b border-theme-border bg-theme-elevated px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-theme-text-secondary uppercase">
                  <PlotyIcon
                    name="solar:chart-square-bold-duotone"
                    size={16}
                    className="text-theme-primary"
                  />
                  <span>Resto de la clasificación</span>
                </div>
                <span className="text-xs font-medium text-theme-text-muted">
                  {restEntries.length}{' '}
                  {restEntries.length === 1 ? 'competidor' : 'competidores'}
                </span>
              </div>

              <ul className="space-y-2 p-2.5 sm:p-3.5">
                {restEntries.map((entry, idx) => {
                  const displayRank = entry.rank || idx + 4;
                  const isMe = isCurrentUserEntry(entry, user?.id);
                  const entryLeague: LeagueTier = entry.league ?? resolveLeagueFromXp(entry.xp);

                  return (
                    <li
                      key={entry.id || entry.userId || `row-${displayRank}`}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors sm:flex-nowrap sm:px-4 ${
                        isMe
                          ? 'border-theme-primary bg-theme-primary/10'
                          : 'border-theme-border bg-theme-card hover:bg-theme-elevated'
                      }`}
                    >
                      {/* Left: Rank + Avatar + Username + League */}
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                            isMe
                              ? 'border-theme-primary/50 bg-theme-primary/15 text-theme-primary'
                              : 'border-theme-border bg-theme-elevated text-theme-text-secondary'
                          }`}
                        >
                          #{displayRank}
                        </span>

                        <AvatarDisplay
                          avatarUrl={entry.avatarUrl}
                          username={entry.username}
                          sizeClass="h-9 w-9"
                          textSizeClass="text-xs"
                          highlight={isMe}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-theme-text">
                              {entry.username}
                            </span>
                            {isMe && (
                              <span className="rounded-full bg-theme-primary px-2 py-0.5 text-[10px] font-bold tracking-wide text-theme-text-inverse uppercase">
                                Tú
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2">
                            <LeagueBadge league={entryLeague} size="sm" />
                            <span className="text-xs text-theme-text-muted">
                              Nv. {entry.level}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Streak & XP */}
                      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                        <div className="inline-flex items-center gap-1 rounded-lg border border-theme-border bg-theme-elevated px-2 py-1 text-xs font-semibold text-theme-text-secondary">
                          <PlotyIcon
                            name="solar:fire-bold-duotone"
                            size={15}
                            className="text-theme-gold"
                          />
                          <span>{entry.currentStreak}d</span>
                        </div>

                        <div className="min-w-[84px] text-right">
                          <div className="inline-flex items-center justify-end gap-1 text-sm font-bold text-theme-text">
                            <PlotyIcon
                              name="solar:bolt-bold-duotone"
                              size={15}
                              className="text-theme-gold"
                            />
                            <span>{entry.xp.toLocaleString()} XP</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default CompetitiveLeaderboard;
