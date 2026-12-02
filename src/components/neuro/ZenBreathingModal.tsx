import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Sparkles, Wind, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  completeZenSession,
  fetchAchievementTree,
  fetchNeuroStatus,
  type ZenCompleteResponse,
} from '../../store/slices/neuroSlice';
import { queueRewardNotification } from '../../store/slices/gamificationSlice';
import { PlotyIcon } from '../PlotyIcon';

export interface ZenBreathingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOTAL_ZEN_SECONDS = 30;
const DEMO_FINISH_THRESHOLD_SECONDS = 6;
const CYCLE_SECONDS = 12;

interface BreathingPhase {
  key: 'inhale' | 'hold' | 'exhale';
  label: string;
  instruction: string;
  targetScale: number;
  glowOpacity: number;
}

const getBreathingPhase = (elapsedSeconds: number): BreathingPhase => {
  const pos = elapsedSeconds % CYCLE_SECONDS;
  if (pos < 4) {
    return {
      key: 'inhale',
      label: 'Inhala (4 s)',
      instruction: 'Toma aire suavemente por la nariz y expande el abdomen.',
      targetScale: 1.28,
      glowOpacity: 0.35,
    };
  }
  if (pos < 8) {
    return {
      key: 'hold',
      label: 'Sostén (4 s)',
      instruction: 'Mantén el aire con calma y relaja los hombros.',
      targetScale: 1.28,
      glowOpacity: 0.55,
    };
  }
  return {
    key: 'exhale',
    label: 'Exhala (4 s)',
    instruction: 'Suelta el aire despacio y libera la tensión acumulada.',
    targetScale: 0.86,
    glowOpacity: 0.18,
  };
};

export const ZenBreathingModal: React.FC<ZenBreathingModalProps> = ({
  isOpen,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const prefersReducedMotion = useReducedMotion();
  const { actionLoading } = useAppSelector((state) => state.neuro);

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [completionResult, setCompletionResult] =
    useState<ZenCompleteResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const hasSubmittedRef = useRef<boolean>(false);

  const finishZenSession = useCallback(
    async (durationSeconds: number) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      setSubmitError(null);

      const resultAction = await dispatch(
        completeZenSession({
          durationSeconds: Math.min(TOTAL_ZEN_SECONDS, Math.max(1, durationSeconds)),
        }),
      );

      if (completeZenSession.fulfilled.match(resultAction)) {
        const res = resultAction.payload;
        setCompletionResult(res);

        if (!res.cappedToday && res.xpAwarded > 0) {
          dispatch(
            queueRewardNotification({
              title: 'Respiración Zen GABA',
              xp: res.xpAwarded,
              coins: 0,
              leveledUp: Boolean(res.leveledUp),
            }),
          );
        }

        dispatch(fetchNeuroStatus());
        dispatch(fetchAchievementTree());
      } else {
        hasSubmittedRef.current = false;
        setSubmitError(
          (resultAction.payload as string) ||
            'No se pudo registrar tu sesión Zen. Puedes intentarlo de nuevo.',
        );
      }
    },
    [dispatch],
  );

  // Reset state each time the modal opens
  useEffect(() => {
    if (isOpen) {
      setElapsedSeconds(0);
      setCompletionResult(null);
      setSubmitError(null);
      hasSubmittedRef.current = false;
    }
  }, [isOpen]);

  // Escape key to close smoothly
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // 30-second countdown timer
  useEffect(() => {
    if (!isOpen || completionResult) return;

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev >= TOTAL_ZEN_SECONDS) {
          return TOTAL_ZEN_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isOpen, completionResult]);

  // Auto-complete at 30 s
  useEffect(() => {
    if (
      isOpen &&
      !completionResult &&
      elapsedSeconds >= TOTAL_ZEN_SECONDS &&
      !hasSubmittedRef.current
    ) {
      void finishZenSession(TOTAL_ZEN_SECONDS);
    }
  }, [isOpen, completionResult, elapsedSeconds, finishZenSession]);

  const remainingSeconds = Math.max(0, TOTAL_ZEN_SECONDS - elapsedSeconds);
  const progressPercent = Math.min(
    100,
    Math.round((elapsedSeconds / TOTAL_ZEN_SECONDS) * 100),
  );
  const phase = getBreathingPhase(elapsedSeconds);
  const canFinishEarly = elapsedSeconds >= DEMO_FINISH_THRESHOLD_SECONDS;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="zen-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-theme-canvas/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-theme-border bg-theme-card p-6 shadow-2xl"
          >
            {/* Subtle serene top aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-teal-500/15 blur-3xl"
            />

            {/* Header */}
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/30 bg-teal-500/15 text-teal-500">
                  <PlotyIcon
                    name="solar:meditation-round-bold-duotone"
                    size={22}
                  />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-500">
                    <Wind className="h-3 w-3" />
                    Modo Zen GABA
                  </span>
                  <h2
                    id="zen-modal-title"
                    className="mt-1 text-lg font-bold text-theme-text"
                  >
                    Respiración Guiada
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar respiración guiada"
                className="rounded-xl border border-theme-border bg-theme-elevated p-2 text-theme-text-muted transition hover:text-theme-text focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body: Active Breathing vs Serene Completion */}
            {!completionResult ? (
              <div className="relative mt-6 flex flex-col items-center text-center">
                {/* Animated breathing circle */}
                <div className="relative my-4 flex h-52 w-52 items-center justify-center">
                  {/* Ambient halo */}
                  <motion.div
                    aria-hidden="true"
                    animate={
                      prefersReducedMotion
                        ? { opacity: phase.glowOpacity }
                        : {
                            scale: phase.targetScale * 1.12,
                            opacity: phase.glowOpacity,
                          }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.2 : 3.6,
                      ease: 'easeInOut',
                    }}
                    className="absolute h-36 w-36 rounded-full bg-teal-500/25 blur-xl"
                  />

                  {/* Expanding core orb */}
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { scale: phase.targetScale }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.2 : 3.6,
                      ease: 'easeInOut',
                    }}
                    className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border-2 border-teal-500/50 bg-gradient-to-br from-teal-500/20 via-emerald-500/15 to-theme-elevated shadow-inner"
                  >
                    <span className="text-3xl font-extrabold tabular-nums text-theme-text">
                      {remainingSeconds}s
                    </span>
                    <span className="mt-1 text-xs font-bold text-teal-500">
                      {phase.label}
                    </span>
                  </motion.div>
                </div>

                {/* Instruction */}
                <p className="min-h-[2.5rem] max-w-xs text-sm text-theme-text-secondary">
                  {phase.instruction}
                </p>

                {/* 30s visual progress bar */}
                <div className="mt-5 w-full space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-theme-text-muted">
                    <span>Progreso de calma</span>
                    <span className="tabular-nums font-semibold text-teal-500">
                      {elapsedSeconds}s / {TOTAL_ZEN_SECONDS}s
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-theme-elevated">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500"
                      initial={false}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="mt-3 w-full rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-500"
                  >
                    {submitError}
                  </p>
                )}

                {/* Discreet demo finish button enabled after 6s */}
                <div className="mt-6 flex w-full items-center justify-between gap-3">
                  <span className="text-[11px] text-theme-text-muted">
                    Ciclo 4-4-4 · Sin prisa
                  </span>
                  <button
                    type="button"
                    disabled={!canFinishEarly || actionLoading}
                    onClick={() => void finishZenSession(elapsedSeconds)}
                    className="rounded-xl border border-teal-500/35 bg-teal-500/15 px-3.5 py-2 text-xs font-semibold text-teal-500 transition hover:bg-teal-500/25 focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {actionLoading
                      ? 'Registrando...'
                      : canFinishEarly
                        ? 'Finalizar sesión Zen'
                        : `Finalizar sesión Zen (${Math.max(0, DEMO_FINISH_THRESHOLD_SECONDS - elapsedSeconds)}s)`}
                  </button>
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative mt-6 flex flex-col items-center text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-500">
                  <CheckCircle2 className="h-8 w-8" />
                </div>

                <h3 className="mt-4 text-base font-bold text-theme-text">
                  Pausa consciente completada
                </h3>

                {!completionResult.cappedToday ? (
                  <p className="mt-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-theme-text">
                    Tu sistema nervioso se ha regulado. +{completionResult.xpAwarded}{' '}
                    XP serenos
                  </p>
                ) : (
                  <p className="mt-2 rounded-2xl border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-sm text-theme-text-secondary">
                    Ya completaste tus 3 sesiones Zen premiadas de hoy, pero la calma
                    siempre suma a tu equilibrio mental.
                  </p>
                )}

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-theme-text-muted">
                  <Sparkles className="h-3.5 w-3.5 text-teal-500" />
                  <span>
                    Sesiones Zen totales: {completionResult.zenSessionsCompleted}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 w-full rounded-xl bg-theme-primary px-4 py-2.5 text-sm font-bold text-theme-text-inverse transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-theme-primary/50"
                >
                  Continuar en calma
                </button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ZenBreathingModal;
