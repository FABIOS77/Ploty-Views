import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  Play,
  Sparkles,
  Square,
  Timer,
  Wind,
  Zap,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  abandonFocusSession,
  clearNeuroError,
  completeFocusSession,
  fetchAchievementTree,
  fetchNeuroStatus,
  startFocusSession,
} from '../../store/slices/neuroSlice';
import { queueRewardNotification } from '../../store/slices/gamificationSlice';
import { PlotyIcon } from '../PlotyIcon';

export interface FocusTimerPanelProps {
  initialActivityId?: string | null;
  onOpenZenModal?: () => void;
}

interface CompletedFocusBanner {
  plannedMinutes: number;
  totalXp: number;
  focusBonusXp: number;
  coins: number;
  leveledUp: boolean;
  newLevel?: number;
}

const FOCUS_PRESETS = [15, 25, 45] as const;
const RING_RADIUS = 76;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const computeEstimatedReward = (minutes: number) => {
  const baseXp = minutes * 2;
  const focusBonusXp = Math.round(baseXp * 0.2);
  return {
    baseXp,
    focusBonusXp,
    totalXp: baseXp + focusBonusXp,
  };
};

const computeRemainingSeconds = (
  startedAt: string,
  plannedMinutes: number,
): number => {
  const totalSeconds = Math.max(60, plannedMinutes * 60);
  const startedMs = Date.parse(startedAt);
  if (Number.isNaN(startedMs)) {
    return totalSeconds;
  }
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
  return Math.max(0, totalSeconds - elapsedSeconds);
};

const formatCountdown = (totalSeconds: number): string => {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export const FocusTimerPanel: React.FC<FocusTimerPanelProps> = ({
  initialActivityId = null,
  onOpenZenModal,
}) => {
  const dispatch = useAppDispatch();
  const { activeFocusSession, actionLoading, error } = useAppSelector(
    (state) => state.neuro,
  );
  const activities = useAppSelector((state) => state.activities.activities);

  const [plannedMinutes, setPlannedMinutes] = useState<number>(25);
  const [selectedActivityId, setSelectedActivityId] = useState<string>(
    initialActivityId ?? '',
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [completedBanner, setCompletedBanner] =
    useState<CompletedFocusBanner | null>(null);

  useEffect(() => {
    if (initialActivityId !== undefined) {
      setSelectedActivityId(initialActivityId ?? '');
    }
  }, [initialActivityId]);

  const selectableActivities = useMemo(
    () =>
      activities.filter(
        (activity) =>
          activity.status === 'PENDING' || activity.status === 'IN_PROGRESS',
      ),
    [activities],
  );

  useEffect(() => {
    if (!activeFocusSession) {
      setRemainingSeconds(0);
      return;
    }

    const updateTick = () => {
      setRemainingSeconds(
        computeRemainingSeconds(
          activeFocusSession.startedAt,
          activeFocusSession.plannedMinutes,
        ),
      );
    };

    updateTick();
    const intervalId = window.setInterval(updateTick, 1000);
    return () => window.clearInterval(intervalId);
  }, [activeFocusSession]);

  const activeTotalSeconds = activeFocusSession
    ? Math.max(60, activeFocusSession.plannedMinutes * 60)
    : plannedMinutes * 60;

  const progressRatio = activeFocusSession
    ? Math.min(
        1,
        Math.max(0, (activeTotalSeconds - remainingSeconds) / activeTotalSeconds),
      )
    : 0;

  const canCompleteNaturally =
    Boolean(activeFocusSession) &&
    (remainingSeconds === 0 || progressRatio >= 0.8);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressRatio);

  const linkedActivityTitle = useMemo(() => {
    if (!activeFocusSession) return null;
    if (activeFocusSession.activity?.title) {
      return activeFocusSession.activity.title;
    }
    if (activeFocusSession.activityId) {
      const match = activities.find((a) => a.id === activeFocusSession.activityId);
      return match?.title ?? null;
    }
    return null;
  }, [activeFocusSession, activities]);

  const estimatedSelected = useMemo(
    () => computeEstimatedReward(plannedMinutes),
    [plannedMinutes],
  );

  const activeEstimatedReward = useMemo(
    () =>
      computeEstimatedReward(
        activeFocusSession?.plannedMinutes ?? plannedMinutes,
      ),
    [activeFocusSession, plannedMinutes],
  );

  const handleStartFocus = async () => {
    setCompletedBanner(null);
    dispatch(clearNeuroError());
    await dispatch(
      startFocusSession({
        plannedMinutes,
        activityId: selectedActivityId || null,
      }),
    );
  };

  const handleCompleteFocus = async () => {
    if (!activeFocusSession) return;
    const targetMinutes = activeFocusSession.plannedMinutes;

    const resultAction = await dispatch(
      completeFocusSession({
        id: activeFocusSession.id,
        actualMinutes: targetMinutes,
      }),
    );

    if (completeFocusSession.fulfilled.match(resultAction)) {
      const payload = resultAction.payload;
      const fallback = computeEstimatedReward(targetMinutes);
      const totalXp = Number(
        payload?.reward?.totalXp ??
          payload?.session?.xpAwarded ??
          fallback.totalXp,
      );
      const focusBonusXp = Number(
        payload?.reward?.focusBonusXp ?? fallback.focusBonusXp,
      );
      const coins = Number(
        payload?.reward?.coins ?? payload?.session?.coinsAwarded ?? 0,
      );

      dispatch(
        queueRewardNotification({
          title: `Sprint de Enfoque (${targetMinutes} min)`,
          xp: totalXp,
          coins,
          leveledUp: Boolean(payload?.leveledUp),
          newLevel: payload?.newLevel,
        }),
      );

      setCompletedBanner({
        plannedMinutes: targetMinutes,
        totalXp,
        focusBonusXp,
        coins,
        leveledUp: Boolean(payload?.leveledUp),
        newLevel: payload?.newLevel,
      });

      dispatch(fetchNeuroStatus());
      dispatch(fetchAchievementTree());
    }
  };

  const handleAbandonFocus = async () => {
    if (!activeFocusSession) return;
    await dispatch(abandonFocusSession(activeFocusSession.id));
  };

  return (
    <section
      aria-label="Modo Enfoque Noradrenalina"
      className="relative flex flex-col justify-between rounded-2xl border border-theme-border bg-theme-card p-5 shadow-sm transition-colors sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-500">
            <PlotyIcon name="solar:target-bold-duotone" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-theme-text sm:text-lg">
                Sprint de Enfoque
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-500">
                <Flame className="h-3 w-3" />
                Noradrenalina
              </span>
            </div>
            <p className="text-xs text-theme-text-secondary">
              Reto acotado con tensión positiva y +20% XP de bono de enfoque.
            </p>
          </div>
        </div>
      </div>

      {/* Inline error notice */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500"
        >
          {error}
        </div>
      )}

      {/* Celebration banner after completing a focus sprint */}
      <AnimatePresence>
        {completedBanner && !activeFocusSession && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-500">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-theme-text">
                    Sprint de {completedBanner.plannedMinutes} min completado
                  </p>
                  <p className="mt-0.5 text-xs text-theme-text-secondary">
                    Ganaste{' '}
                    <span className="font-semibold text-emerald-500">
                      +{completedBanner.totalXp} XP
                    </span>{' '}
                    (incluye +{completedBanner.focusBonusXp} XP de bono)
                    {completedBanner.coins > 0 && (
                      <>
                        {' '}
                        y{' '}
                        <span className="font-semibold text-theme-gold">
                          +{completedBanner.coins} monedas
                        </span>
                      </>
                    )}
                    .
                    {completedBanner.leveledUp && completedBanner.newLevel
                      ? ` Subiste al nivel ${completedBanner.newLevel}.`
                      : ''}
                  </p>
                </div>
              </div>

              {onOpenZenModal && (
                <button
                  type="button"
                  onClick={onOpenZenModal}
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/15 px-3.5 py-2 text-xs font-semibold text-teal-500 transition hover:bg-teal-500/25 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                >
                  <Wind className="h-4 w-4" />
                  Descomprimir 30 s (Modo Zen GABA)
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content: Setup vs Active Session */}
      {!activeFocusSession ? (
        <div className="mt-5 space-y-5">
          {/* Duration selector */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-theme-text-muted">
              Duración del Sprint
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {FOCUS_PRESETS.map((minutes) => {
                const isSelected = plannedMinutes === minutes;
                const est = computeEstimatedReward(minutes);
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => setPlannedMinutes(minutes)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-center justify-center rounded-xl border px-3 py-3 text-center transition focus:outline-none focus:ring-2 focus:ring-theme-primary/40 ${
                      isSelected
                        ? 'border-theme-primary bg-theme-primary/15 text-theme-text shadow-sm'
                        : 'border-theme-border bg-theme-elevated text-theme-text-secondary hover:border-theme-primary/40 hover:text-theme-text'
                    }`}
                  >
                    <span className="text-lg font-extrabold tabular-nums text-theme-text">
                      {minutes} min
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium text-theme-text-muted">
                      {est.baseXp} XP + 20%
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-500">
                      <Zap className="h-2.5 w-2.5" />
                      +{est.totalXp} XP
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reward estimate summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-theme-border bg-theme-elevated px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-theme-text-secondary">
              <Sparkles className="h-4 w-4 text-theme-gold" />
              <span>Recompensa estimada:</span>
            </div>
            <div className="font-semibold text-theme-text">
              {estimatedSelected.baseXp} XP base{' '}
              <span className="text-amber-500">
                +{estimatedSelected.focusBonusXp} XP (+20%)
              </span>{' '}
              ={' '}
              <span className="text-theme-primary">
                {estimatedSelected.totalXp} XP
              </span>
            </div>
          </div>

          {/* Optional activity selector */}
          <div>
            <label
              htmlFor="focus-activity-select"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-theme-text-muted"
            >
              Vincular actividad (opcional)
            </label>
            <select
              id="focus-activity-select"
              value={selectedActivityId}
              onChange={(e) => setSelectedActivityId(e.target.value)}
              className="w-full rounded-xl border border-theme-border bg-theme-elevated px-3.5 py-2.5 text-sm text-theme-text transition focus:border-theme-primary focus:outline-none focus:ring-2 focus:ring-theme-primary/30"
            >
              <option value="">Enfoque libre (sin actividad vinculada)</option>
              {selectableActivities.map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {activity.title}
                </option>
              ))}
            </select>
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            disabled={actionLoading}
            onClick={handleStartFocus}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-theme-primary px-4 py-3 text-sm font-bold text-theme-text-inverse shadow-sm transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-theme-primary/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            {actionLoading ? 'Iniciando sprint...' : 'Iniciar Sprint de Enfoque'}
          </button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col items-center">
          {/* Linked activity pill */}
          {linkedActivityTitle && (
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-theme-border bg-theme-elevated px-3.5 py-1.5 text-xs font-medium text-theme-text">
              <Timer className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="truncate">{linkedActivityTitle}</span>
            </div>
          )}

          {/* Circular animated SVG countdown ring */}
          <div className="relative flex h-44 w-44 items-center justify-center">
            <svg
              className="h-full w-full -rotate-90"
              viewBox="0 0 176 176"
              aria-hidden="true"
            >
              <circle
                cx="88"
                cy="88"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="10"
                className="stroke-theme-elevated"
              />
              <circle
                cx="88"
                cy="88"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="stroke-amber-500 transition-[stroke-dashoffset] duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className="text-3xl font-extrabold tabular-nums tracking-tight text-theme-text"
                aria-live="off"
              >
                {formatCountdown(remainingSeconds)}
              </span>
              <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                {Math.round(progressRatio * 100)}% completado
              </span>
            </div>
          </div>

          {/* Energetic tension bar & potential reward */}
          <div className="mt-4 w-full space-y-2 rounded-xl border border-theme-border bg-theme-elevated p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-theme-text-secondary">
                Tensión de enfoque
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                <Zap className="h-3.5 w-3.5" />
                +{activeEstimatedReward.totalXp} XP (+20% XP de bono de enfoque)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-theme-canvas">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-theme-primary"
                initial={false}
                animate={{ width: `${Math.max(4, Math.round(progressRatio * 100))}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={actionLoading}
              onClick={handleAbandonFocus}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-theme-border bg-theme-elevated px-4 py-2.5 text-sm font-semibold text-theme-text-secondary transition hover:border-theme-text-muted hover:text-theme-text focus:outline-none focus:ring-2 focus:ring-theme-border disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Square className="h-4 w-4" />
              Abandonar
            </button>

            <button
              type="button"
              disabled={actionLoading || !canCompleteNaturally}
              onClick={handleCompleteFocus}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-theme-primary px-4 py-2.5 text-sm font-bold text-theme-text-inverse shadow-sm transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-theme-primary/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Completar Enfoque
            </button>
          </div>

          {/* Non-punitive note + discreet Demo Fair button */}
          <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-2 text-[11px] text-theme-text-muted">
            <span>
              Salir antes no genera penalización. Se habilita completar al 80%.
            </span>
            <button
              type="button"
              disabled={actionLoading}
              onClick={handleCompleteFocus}
              className="rounded-lg border border-theme-border bg-theme-elevated/80 px-2.5 py-1 text-[11px] font-medium text-theme-text-secondary transition hover:border-amber-500/40 hover:text-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-50"
            >
              Completar Demo (Feria)
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default FocusTimerPanel;
