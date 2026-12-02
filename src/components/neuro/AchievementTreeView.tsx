import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Coins,
  Lock,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  claimAchievementNode,
  fetchAchievementTree,
  selectAchievementsByBranchMemo,
  selectClaimableAchievementsCountMemo,
  type AchievementBranch,
  type ClaimAchievementNodeResponse,
  type EvaluatedAchievementNode,
} from '../../store/slices/neuroSlice';
import { queueRewardNotification } from '../../store/slices/gamificationSlice';
import { PlotyIcon } from '../PlotyIcon';
import { triggerNodeClaimBurst } from '../../common/motion/confetti';
import {
  bentoSpringTransition,
  staggerContainerVariants,
  staggerItemVariants,
} from '../../common/motion/motion-skills';

export interface AchievementTreeViewProps {
  readonly className?: string;
  readonly onNodeClaimed?: (result: ClaimAchievementNodeResponse) => void;
}

interface BranchVisualConfig {
  readonly id: AchievementBranch;
  readonly name: string;
  readonly subtitle: string;
  readonly icon: string;
  readonly confettiColors: readonly string[];
  readonly accentText: string;
  readonly accentBgSoft: string;
  readonly accentBgMedium: string;
  readonly accentBgSolid: string;
  readonly accentBorder: string;
  readonly accentBorderStrong: string;
  readonly claimButtonClass: string;
}

const BRANCH_ORDER: readonly AchievementBranch[] = [
  'DOPAMINE',
  'NORADRENALINE',
  'GABA',
  'MASTERY',
];

const BRANCH_CONFIG: Readonly<Record<AchievementBranch, BranchVisualConfig>> = {
  DOPAMINE: {
    id: 'DOPAMINE',
    name: 'Dopamina',
    subtitle: 'Impulso y Progreso',
    icon: 'solar:bolt-bold-duotone',
    confettiColors: ['#F59E0B', '#FBBF24', '#FDE047'],
    accentText: 'text-amber-500',
    accentBgSoft: 'bg-amber-500/10',
    accentBgMedium: 'bg-amber-500/15',
    accentBgSolid: 'bg-amber-500',
    accentBorder: 'border-amber-500/35',
    accentBorderStrong: 'border-amber-500/70',
    claimButtonClass:
      'bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 border-amber-500/50',
  },
  NORADRENALINE: {
    id: 'NORADRENALINE',
    name: 'Noradrenalina',
    subtitle: 'Enfoque y Reto',
    icon: 'solar:flame-bold-duotone',
    confettiColors: ['#F97316', '#EF4444', '#FB923C'],
    accentText: 'text-orange-500',
    accentBgSoft: 'bg-orange-500/10',
    accentBgMedium: 'bg-orange-500/15',
    accentBgSolid: 'bg-orange-500',
    accentBorder: 'border-orange-500/35',
    accentBorderStrong: 'border-orange-500/70',
    claimButtonClass:
      'bg-orange-500/15 hover:bg-orange-500/25 text-orange-500 border-orange-500/50',
  },
  GABA: {
    id: 'GABA',
    name: 'GABA',
    subtitle: 'Calma y Sostenibilidad',
    icon: 'solar:leaf-bold-duotone',
    confettiColors: ['#10B981', '#14B8A6', '#34D399'],
    accentText: 'text-emerald-500',
    accentBgSoft: 'bg-emerald-500/10',
    accentBgMedium: 'bg-emerald-500/15',
    accentBgSolid: 'bg-emerald-500',
    accentBorder: 'border-emerald-500/35',
    accentBorderStrong: 'border-emerald-500/70',
    claimButtonClass:
      'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 border-emerald-500/50',
  },
  MASTERY: {
    id: 'MASTERY',
    name: 'Maestría',
    subtitle: 'Dominio Integral',
    icon: 'solar:cup-star-bold-duotone',
    confettiColors: ['#8B5CF6', '#A855F7', '#F59E0B'],
    accentText: 'text-violet-500',
    accentBgSoft: 'bg-violet-500/10',
    accentBgMedium: 'bg-violet-500/15',
    accentBgSolid: 'bg-violet-500',
    accentBorder: 'border-violet-500/35',
    accentBorderStrong: 'border-violet-500/70',
    claimButtonClass:
      'bg-violet-500/15 hover:bg-violet-500/25 text-violet-500 border-violet-500/50',
  },
};

const getNodeIconName = (
  node: EvaluatedAchievementNode,
  fallbackIcon: string,
): string => {
  const extended = node as { iconName?: string; icon?: string };
  return extended.iconName ?? node.icon ?? fallbackIcon;
};

const computeNodeProgress = (node: EvaluatedAchievementNode) => {
  const targetValue =
    typeof node.targetValue === 'number' && node.targetValue > 0
      ? node.targetValue
      : 1;
  const rawCurrent =
    typeof node.currentValue === 'number' && Number.isFinite(node.currentValue)
      ? Math.max(0, node.currentValue)
      : node.isClaimed || node.isUnlocked
        ? targetValue
        : 0;
  const displayCurrent = Math.min(rawCurrent, targetValue);
  const computedPercent =
    typeof node.progressPercent === 'number' &&
    Number.isFinite(node.progressPercent)
      ? node.progressPercent
      : (rawCurrent / targetValue) * 100;
  const percent = node.isClaimed
    ? 100
    : Math.min(100, Math.max(0, Math.round(computedPercent)));

  return {
    currentValue: displayCurrent,
    targetValue,
    percent,
  };
};

interface BranchConnectorProps {
  readonly isActive: boolean;
  readonly accentText: string;
  readonly prefersReducedMotion: boolean;
}

const BranchConnector: React.FC<BranchConnectorProps> = ({
  isActive,
  accentText,
  prefersReducedMotion,
}) => {
  const pathTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.75, ease: 'easeInOut' as const };

  return (
    <div
      className="flex items-center justify-center py-0.5 select-none"
      aria-hidden="true"
    >
      <svg
        width="28"
        height="36"
        viewBox="0 0 28 36"
        fill="none"
        className="overflow-visible"
      >
        <path
          d="M14 4 L14 32"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          className="text-theme-border"
        />
        <motion.path
          d="M14 4 L14 32"
          stroke="currentColor"
          strokeWidth={7}
          strokeLinecap="round"
          className={accentText}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: isActive ? 1 : 0,
            opacity: isActive ? 0.22 : 0,
          }}
          transition={pathTransition}
        />
        <motion.path
          d="M14 4 L14 32"
          stroke="currentColor"
          strokeWidth={2.75}
          strokeLinecap="round"
          className={accentText}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: isActive ? 1 : 0 }}
          transition={pathTransition}
        />
        <circle
          cx="14"
          cy="4"
          r="3"
          fill="currentColor"
          className={isActive ? accentText : 'text-theme-border'}
        />
        <motion.circle
          cx="14"
          cy="32"
          r="3"
          fill="currentColor"
          className={isActive ? accentText : 'text-theme-border'}
          initial={{ scale: 0.85 }}
          animate={{ scale: isActive ? 1.1 : 0.85 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.35, delay: isActive ? 0.45 : 0 }
          }
        />
      </svg>
    </div>
  );
};

interface AchievementNodeCardProps {
  readonly node: EvaluatedAchievementNode;
  readonly tierNumber: number;
  readonly branch: BranchVisualConfig;
  readonly parentSatisfied: boolean;
  readonly isCharging: boolean;
  readonly isShockwave: boolean;
  readonly isBusy: boolean;
  readonly prefersReducedMotion: boolean;
  readonly onClaim: (
    node: EvaluatedAchievementNode,
    originX: number,
    originY: number,
    branch: BranchVisualConfig,
  ) => void;
}

const AchievementNodeCard: React.FC<AchievementNodeCardProps> = ({
  node,
  tierNumber,
  branch,
  parentSatisfied,
  isCharging,
  isShockwave,
  isBusy,
  prefersReducedMotion,
  onClaim,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { currentValue, targetValue, percent } = computeNodeProgress(node);
  const iconName = getNodeIconName(node, branch.icon);

  const isClaimed = Boolean(node.isClaimed);
  const canClaim = !isClaimed && Boolean(node.canClaim);
  const isWaitingParent =
    !isClaimed && !canClaim && Boolean(node.isUnlocked) && !parentSatisfied;
  const isLocked = !isClaimed && !canClaim;

  const handleClaimClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!canClaim || isBusy) return;
    const rect =
      cardRef.current?.getBoundingClientRect() ??
      event.currentTarget.getBoundingClientRect();
    const viewportWidth =
      typeof window !== 'undefined' && window.innerWidth > 0
        ? window.innerWidth
        : 1;
    const viewportHeight =
      typeof window !== 'undefined' && window.innerHeight > 0
        ? window.innerHeight
        : 1;
    const originX = (rect.left + rect.width / 2) / viewportWidth;
    const originY = (rect.top + rect.height / 2) / viewportHeight;
    onClaim(node, originX, originY, branch);
  };

  const cardSurfaceClass = isClaimed
    ? `bg-theme-card border-2 ${branch.accentBorderStrong} shadow-sm`
    : canClaim
      ? `bg-theme-card border-2 ${branch.accentBorderStrong} shadow-sm`
      : 'bg-theme-elevated border border-theme-border opacity-80';

  return (
    <motion.div
      ref={cardRef}
      variants={staggerItemVariants}
      className={`relative rounded-2xl p-4 transition-colors ${cardSurfaceClass}`}
    >
      {/* Subtle pulsing halo when ready to claim */}
      {canClaim && !prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-px rounded-2xl border-2 ${branch.accentBorderStrong}`}
          animate={{
            opacity: [0.3, 0.85, 0.3],
            scale: [1, 1.015, 1],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Expanding shockwave ring upon successful claim */}
      <AnimatePresence>
        {isShockwave && !prefersReducedMotion && (
          <motion.div
            key={`shockwave-${node.id}`}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-2xl border-2 ${branch.accentBorderStrong}`}
            initial={{ scale: 0.94, opacity: 0.9 }}
            animate={{ scale: 1.14, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* Top metadata row: Tier + Status */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center rounded-full bg-theme-elevated border border-theme-border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-theme-text-muted">
          Nivel {tierNumber}
        </span>

        {isClaimed && (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${branch.accentBgMedium} ${branch.accentText} ${branch.accentBorder}`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            Desbloqueado
          </span>
        )}

        {canClaim && (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${branch.accentBgMedium} ${branch.accentText} ${branch.accentBorder}`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            Reclamar
          </span>
        )}

        {isWaitingParent && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500">
            <Lock className="w-3 h-3 shrink-0" />
            Requiere Tier anterior
          </span>
        )}

        {isLocked && !isWaitingParent && (
          <span className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-card px-2.5 py-0.5 text-[11px] font-medium text-theme-text-muted">
            <Lock className="w-3 h-3 shrink-0" />
            Bloqueado
          </span>
        )}
      </div>

      {/* Node emblem + title + description */}
      <div className="flex items-start gap-3">
        <div
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
            isClaimed || canClaim
              ? `${branch.accentBgSoft} ${branch.accentBorder} ${branch.accentText}`
              : 'bg-theme-card border-theme-border text-theme-text-muted'
          }`}
        >
          <PlotyIcon name={iconName} size={22} />

          {/* Progressive SVG charging ring (~350ms) during claim */}
          {isCharging && (
            <svg
              aria-hidden="true"
              viewBox="0 0 44 44"
              className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] -rotate-90"
            >
              <circle
                cx="22"
                cy="22"
                r="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="text-theme-border"
              />
              <motion.circle
                cx="22"
                cy="22"
                r="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className={branch.accentText}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.35,
                  ease: 'easeInOut',
                }}
              />
            </svg>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-bold text-theme-text leading-snug">
            {node.title}
          </h4>
          <p className="mt-0.5 text-xs text-theme-text-secondary leading-relaxed">
            {node.description}
          </p>
        </div>
      </div>

      {/* Real progress bar */}
      <div className="mt-3.5">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="font-medium text-theme-text-muted">Progreso</span>
          <span className="font-semibold tabular-nums text-theme-text-secondary">
            {currentValue} / {targetValue} ({percent}%)
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-theme-canvas border border-theme-border">
          <motion.div
            className={`h-full rounded-full ${
              isClaimed || canClaim ? branch.accentBgSolid : 'bg-theme-primary'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.55, ease: 'easeOut' }
            }
          />
        </div>
      </div>

      {/* Rewards strip */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-lg bg-theme-elevated border border-theme-border px-2 py-1 text-[11px] font-semibold text-theme-text">
          <Zap className="w-3.5 h-3.5 text-theme-gold shrink-0" />+{node.xpReward}{' '}
          XP
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-theme-elevated border border-theme-border px-2 py-1 text-[11px] font-semibold text-theme-text">
          <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />+
          {node.coinReward} monedas
        </span>
      </div>

      {/* Interactive Claim CTA */}
      {canClaim && (
        <motion.button
          type="button"
          onClick={handleClaimClick}
          disabled={isBusy}
          whileHover={prefersReducedMotion || isBusy ? undefined : { scale: 1.015 }}
          whileTap={prefersReducedMotion || isBusy ? undefined : { scale: 0.985 }}
          transition={bentoSpringTransition}
          aria-label={`Reclamar logro ${node.title}`}
          className={`mt-3.5 w-full inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-theme-primary disabled:opacity-60 disabled:cursor-not-allowed ${branch.claimButtonClass}`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{isCharging ? 'Reclamando...' : 'Reclamar logro'}</span>
        </motion.button>
      )}
    </motion.div>
  );
};

export const AchievementTreeView: React.FC<AchievementTreeViewProps> = ({
  className = '',
  onNodeClaimed,
}) => {
  const dispatch = useAppDispatch();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const achievementsByBranch = useAppSelector(selectAchievementsByBranchMemo);
  const claimableCount = useAppSelector(selectClaimableAchievementsCountMemo);
  const loading = useAppSelector((state) => state.neuro.loading);
  const actionLoading = useAppSelector((state) => state.neuro.actionLoading);
  const lastClaimedNode = useAppSelector((state) => state.neuro.lastClaimedNode);

  const [chargingNodeId, setChargingNodeId] = useState<string | null>(null);
  const [shockwaveNodeId, setShockwaveNodeId] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const shockwaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (shockwaveTimerRef.current !== null) {
        window.clearTimeout(shockwaveTimerRef.current);
      }
    };
  }, []);

  const orderedBranches = useMemo(() => {
    return BRANCH_ORDER.map((branchKey) => {
      const nodes = achievementsByBranch[branchKey] ?? [];
      const sortedNodes = [...nodes].sort(
        (a, b) => (a.tier ?? 0) - (b.tier ?? 0),
      );
      const claimedInBranch = sortedNodes.reduce(
        (acc, n) => acc + (n.isClaimed ? 1 : 0),
        0,
      );
      return {
        config: BRANCH_CONFIG[branchKey],
        nodes: sortedNodes,
        claimedCount: claimedInBranch,
      };
    });
  }, [achievementsByBranch]);

  const { totalNodes, claimedNodes, globalPercent } = useMemo(() => {
    let total = 0;
    let claimed = 0;
    for (const branch of orderedBranches) {
      total += branch.nodes.length;
      claimed += branch.claimedCount;
    }
    const percent = total > 0 ? Math.round((claimed / total) * 100) : 0;
    return {
      totalNodes: total,
      claimedNodes: claimed,
      globalPercent: percent,
    };
  }, [orderedBranches]);

  const handleClaimNode = useCallback(
    async (
      node: EvaluatedAchievementNode,
      originX: number,
      originY: number,
      branch: BranchVisualConfig,
    ) => {
      if (chargingNodeId !== null || actionLoading) return;

      setClaimError(null);
      setChargingNodeId(node.id);

      const minChargeMs = prefersReducedMotion ? 0 : 350;

      try {
        const [result] = await Promise.all([
          dispatch(claimAchievementNode(node.id)).unwrap(),
          minChargeMs > 0
            ? new Promise<void>((resolve) => {
                window.setTimeout(resolve, minChargeMs);
              })
            : Promise.resolve(),
        ]);

        if (!mountedRef.current) return;

        setShockwaveNodeId(node.id);
        if (shockwaveTimerRef.current !== null) {
          window.clearTimeout(shockwaveTimerRef.current);
        }
        shockwaveTimerRef.current = window.setTimeout(() => {
          if (mountedRef.current) {
            setShockwaveNodeId((prev) => (prev === node.id ? null : prev));
          }
        }, 720);

        triggerNodeClaimBurst(originX, originY, branch.confettiColors);

        const xpGained = Number(result?.xpGained ?? node.xpReward ?? 0);
        const coinsGained = Number(result?.coinsGained ?? node.coinReward ?? 0);

        dispatch(
          queueRewardNotification({
            title: `Logro desbloqueado: ${node.title}`,
            xp: xpGained,
            coins: coinsGained,
            leveledUp: Boolean(result?.leveledUp),
          }),
        );

        onNodeClaimed?.(result);
      } catch (err) {
        if (!mountedRef.current) return;
        const message =
          typeof err === 'string'
            ? err
            : 'No se pudo reclamar el logro. Intenta nuevamente.';
        setClaimError(message);
      } finally {
        if (mountedRef.current) {
          setChargingNodeId(null);
        }
      }
    },
    [
      actionLoading,
      chargingNodeId,
      dispatch,
      onNodeClaimed,
      prefersReducedMotion,
    ],
  );

  const handleReloadTree = useCallback(() => {
    setClaimError(null);
    dispatch(fetchAchievementTree());
  }, [dispatch]);

  if (loading && totalNodes === 0) {
    return (
      <div className={`space-y-5 ${className}`} aria-busy="true">
        <div className="rounded-2xl border border-theme-border bg-theme-card p-5 animate-pulse">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="space-y-2">
              <div className="h-5 w-48 rounded-lg bg-theme-elevated" />
              <div className="h-3.5 w-36 rounded-lg bg-theme-elevated" />
            </div>
            <div className="h-7 w-16 rounded-lg bg-theme-elevated" />
          </div>
          <div className="h-2.5 w-full rounded-full bg-theme-elevated" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {BRANCH_ORDER.map((branchKey) => (
            <div
              key={branchKey}
              className="rounded-2xl border border-theme-border bg-theme-card p-4 space-y-4 animate-pulse"
            >
              <div className="h-12 rounded-xl bg-theme-elevated" />
              <div className="h-36 rounded-2xl bg-theme-elevated" />
              <div className="h-36 rounded-2xl bg-theme-elevated" />
              <div className="h-36 rounded-2xl bg-theme-elevated" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!loading && totalNodes === 0) {
    return (
      <div
        className={`rounded-2xl border border-theme-border bg-theme-card p-8 text-center ${className}`}
      >
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-theme-border bg-theme-elevated text-theme-primary">
          <PlotyIcon name="solar:cup-star-bold-duotone" size={26} />
        </div>
        <h3 className="text-base font-bold text-theme-text">
          Árbol de logros sin datos todavía
        </h3>
        <p className="mt-1 text-sm text-theme-text-secondary">
          Completa actividades, sesiones de foco o pausas conscientes para
          desbloquear tus primeros nodos.
        </p>
        <button
          type="button"
          onClick={handleReloadTree}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-theme-border bg-theme-elevated px-4 py-2 text-xs font-semibold text-theme-text hover:border-theme-primary transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Actualizar árbol
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Árbol de Logros"
      className={`space-y-5 ${className}`}
    >
      {/* Top global summary bar */}
      <div className="rounded-2xl border border-theme-border bg-theme-card p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-theme-border bg-theme-elevated text-theme-gold">
              <PlotyIcon name="solar:cup-star-bold-duotone" size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-theme-text leading-tight">
                Árbol de Logros Neuro-Adaptativo
              </h3>
              <p className="mt-0.5 text-sm text-theme-text-secondary tabular-nums">
                {claimedNodes} / {totalNodes} logros desbloqueados
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {claimableCount > 0 && (
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: [1, 1.04, 1] }
                }
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-500"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {claimableCount}{' '}
                  {claimableCount === 1
                    ? 'listo para reclamar'
                    : 'listos para reclamar'}
                </span>
              </motion.div>
            )}

            <div className="text-right">
              <span className="text-xl font-extrabold tabular-nums text-theme-text">
                {globalPercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Global animated progress bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full border border-theme-border bg-theme-elevated">
          <motion.div
            className="h-full rounded-full bg-theme-primary"
            initial={{ width: 0 }}
            animate={{ width: `${globalPercent}%` }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.7, ease: 'easeOut' }
            }
          />
        </div>

        {/* Last claimed confirmation pill */}
        {lastClaimedNode && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-theme-border bg-theme-elevated px-3 py-2 text-xs text-theme-text-secondary">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>
              Último logro reclamado:{' '}
              <strong className="text-theme-text">
                {lastClaimedNode.node.title}
              </strong>
            </span>
            <span className="font-semibold text-theme-gold">
              +{lastClaimedNode.xpGained} XP
            </span>
            <span className="font-semibold text-amber-500">
              +{lastClaimedNode.coinsGained} monedas
            </span>
          </div>
        )}

        {claimError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-orange-500/40 bg-orange-500/10 px-3 py-2 text-xs font-medium text-orange-500"
          >
            {claimError}
          </div>
        )}
      </div>

      {/* 4-Branch Skill Tree Grid */}
      <motion.div
        variants={staggerContainerVariants}
        initial={prefersReducedMotion ? false : 'hidden'}
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start"
      >
        {orderedBranches.map(({ config, nodes, claimedCount }) => (
          <div
            key={config.id}
            className="rounded-2xl border border-theme-border bg-theme-canvas p-4 flex flex-col"
          >
            {/* Branch header */}
            <div
              className={`mb-4 flex items-center justify-between gap-2 rounded-xl border p-3 ${config.accentBgSoft} ${config.accentBorder}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-theme-card ${config.accentBorder} ${config.accentText}`}
                >
                  <PlotyIcon name={config.icon} size={20} />
                </div>
                <div className="min-w-0">
                  <h4
                    className={`text-sm font-bold leading-tight truncate ${config.accentText}`}
                  >
                    {config.name}
                  </h4>
                  <p className="text-[11px] text-theme-text-secondary truncate">
                    {config.subtitle}
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-full border border-theme-border bg-theme-card px-2 py-0.5 text-[11px] font-bold tabular-nums text-theme-text">
                {claimedCount}/{nodes.length}
              </span>
            </div>

            {/* Tier nodes + vertical animated connectors */}
            <div className="flex flex-col">
              {nodes.map((node, index) => {
                const prevNode = index > 0 ? nodes[index - 1] : null;
                const nextNode =
                  index < nodes.length - 1 ? nodes[index + 1] : null;
                const parentSatisfied =
                  node.parentClaimed !== undefined
                    ? node.parentClaimed
                    : prevNode
                      ? prevNode.isClaimed
                      : true;
                const isConnectorActive = nextNode
                  ? Boolean(nextNode.parentClaimed || node.isClaimed)
                  : false;

                return (
                  <React.Fragment key={node.id}>
                    <AchievementNodeCard
                      node={node}
                      tierNumber={node.tier ?? index + 1}
                      branch={config}
                      parentSatisfied={parentSatisfied}
                      isCharging={chargingNodeId === node.id}
                      isShockwave={shockwaveNodeId === node.id}
                      isBusy={chargingNodeId !== null || actionLoading}
                      prefersReducedMotion={prefersReducedMotion}
                      onClaim={handleClaimNode}
                    />
                    {nextNode && (
                      <BranchConnector
                        isActive={isConnectorActive}
                        accentText={config.accentText}
                        prefersReducedMotion={prefersReducedMotion}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
};

export default AchievementTreeView;
