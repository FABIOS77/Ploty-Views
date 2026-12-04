import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  HeartHandshake,
  ShieldCheck,
  Wind,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  activateRestShield,
  fetchAchievementTree,
  fetchNeuroStatus,
  type WellnessLoadLevel,
} from '../../store/slices/neuroSlice';
import { PlotyIcon } from '../PlotyIcon';

export interface GabaWellnessPanelProps {
  onOpenZenModal: () => void;
}

const getLoadLevelMeta = (loadLevel: WellnessLoadLevel) => {
  switch (loadLevel) {
    case 'REST_RECOMMENDED':
      return {
        label: 'Descanso Recomendado',
        badgeClass:
          'border-teal-500/40 bg-teal-500/15 text-teal-500',
        fallbackMessage:
          'Has sostenido un gran esfuerzo hoy. Tomar un descanso consciente consolida tu memoria y protege tu bienestar.',
      };
    case 'HIGH':
      return {
        label: 'Ritmo Intenso — considera una pausa breve',
        badgeClass:
          'border-amber-500/40 bg-amber-500/15 text-amber-500',
        fallbackMessage:
          'Tu ritmo de trabajo está elevado. Una pausa breve de 30 segundos te ayudará a mantener claridad.',
      };
    case 'OPTIMAL':
    default:
      return {
        label: 'Ritmo Saludable',
        badgeClass:
          'border-emerald-500/40 bg-emerald-500/15 text-emerald-500',
        fallbackMessage:
          'Tu ritmo diario es equilibrado y sostenible.',
      };
  }
};

export const GabaWellnessPanel: React.FC<GabaWellnessPanelProps> = ({
  onOpenZenModal,
}) => {
  const dispatch = useAppDispatch();
  const { wellness, actionLoading, error } = useAppSelector(
    (state) => state.neuro,
  );

  const [shieldFeedback, setShieldFeedback] = useState<string | null>(null);
  const [shieldError, setShieldError] = useState<string | null>(null);

  const loadLevel: WellnessLoadLevel = wellness?.loadLevel ?? 'OPTIMAL';
  const loadMeta = getLoadLevelMeta(loadLevel);
  const displayMessage = wellness?.message?.trim() || loadMeta.fallbackMessage;
  const restShields = wellness?.restShields ?? 0;

  const handleActivateRestShield = async () => {
    setShieldFeedback(null);
    setShieldError(null);

    const resultAction = await dispatch(activateRestShield());
    if (activateRestShield.fulfilled.match(resultAction)) {
      setShieldFeedback(
        'Día de Calma activado. Tu racha de hoy queda protegida sin castigo para que descanses con tranquilidad.',
      );
      dispatch(fetchNeuroStatus());
      dispatch(fetchAchievementTree());
    } else {
      setShieldError(
        (resultAction.payload as string) ||
          'No fue posible activar el Escudo de Calma en este momento.',
      );
    }
  };

  return (
    <section
      aria-label="Bienestar y Equilibrio"
      className="flex flex-col justify-between rounded-2xl border border-theme-border bg-theme-card p-5 shadow-sm transition-colors sm:p-6"
    >
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-500/30 bg-teal-500/15 text-teal-500">
              <PlotyIcon name="solar:shield-star-bold-duotone" size={24} />
            </div>
            <div>
              <h2 className="text-base font-bold text-theme-text sm:text-lg">
                Semáforo de Bienestar
              </h2>
              <p className="text-xs text-theme-text-secondary">
                Equilibrio diario y protección contra el agotamiento.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${loadMeta.badgeClass}`}
          >
            <Activity className="h-3.5 w-3.5" />
            {loadMeta.label}
          </span>
        </div>

        {/* Cognitive Load Banner */}
        {loadLevel === 'REST_RECOMMENDED' ? (
          <div className="mt-4 rounded-2xl border border-teal-500/40 bg-teal-500/10 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-500">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-theme-text">
                  Descanso consciente recomendado
                </p>
                <p className="text-xs leading-relaxed text-theme-text-secondary">
                  {displayMessage}
                </p>
                <p className="pt-1 text-xs font-medium text-teal-500">
                  Hoy registras {wellness?.todayCompletions ?? 0} tareas completadas y{' '}
                  {wellness?.todayFocusMinutes ?? 0} min de enfoque profundo.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-theme-border bg-theme-elevated px-3.5 py-2.5 text-xs text-theme-text-secondary">
            {displayMessage}
          </p>
        )}

        {/* Compact Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-theme-border bg-theme-elevated p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-theme-text-muted">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>Hoy</span>
            </div>
            <p className="mt-1 text-lg font-extrabold tabular-nums text-theme-text">
              {wellness?.todayCompletions ?? 0}
            </p>
            <p className="text-[11px] text-theme-text-muted">tareas</p>
          </div>

          <div className="rounded-xl border border-theme-border bg-theme-elevated p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-theme-text-muted">
              <Clock className="h-3.5 w-3.5 text-amber-500" />
              <span>Enfoque</span>
            </div>
            <p className="mt-1 text-lg font-extrabold tabular-nums text-theme-text">
              {wellness?.todayFocusMinutes ?? 0}
              <span className="text-xs font-semibold text-theme-text-muted">
                {' '}
                / {wellness?.focusMinutesTotal ?? 0}m
              </span>
            </p>
            <p className="text-[11px] text-theme-text-muted">hoy / total</p>
          </div>

          <div className="rounded-xl border border-theme-border bg-theme-elevated p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-theme-text-muted">
              <Wind className="h-3.5 w-3.5 text-teal-500" />
              <span>Zen</span>
            </div>
            <p className="mt-1 text-lg font-extrabold tabular-nums text-theme-text">
              {wellness?.zenSessionsCompleted ?? 0}
            </p>
            <p className="text-[11px] text-theme-text-muted">sesiones</p>
          </div>
        </div>

        {/* Rest Shield Section */}
        <div className="mt-4 rounded-2xl border border-theme-border bg-theme-elevated p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-500">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-theme-text">
                  Escudo de Calma
                </p>
                <p className="text-xs text-theme-text-secondary">
                  Disponibles:{' '}
                  <span className="font-bold tabular-nums text-theme-text">
                    {restShields}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={actionLoading || restShields <= 0}
              onClick={handleActivateRestShield}
              className="rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-bold text-sky-500 transition hover:bg-sky-500/25 focus:outline-none focus:ring-2 focus:ring-sky-500/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading ? 'Activando...' : 'Activar Día de Calma'}
            </button>
          </div>

          {shieldFeedback && (
            <p
              role="status"
              className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-500"
            >
              {shieldFeedback}
            </p>
          )}

          {(shieldError || (restShields <= 0 && !shieldFeedback)) && (
            <p
              role={shieldError ? 'alert' : 'status'}
              className={`mt-3 rounded-xl border px-3 py-2 text-xs ${
                shieldError
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-500'
                  : 'border-theme-border bg-theme-card text-theme-text-muted'
              }`}
            >
              {shieldError ??
                'No te quedan Escudos de Calma disponibles por ahora. Completa logros de bienestar para obtener más.'}
            </p>
          )}

          {!shieldError && error && (
            <p className="mt-2 text-xs text-theme-text-muted">{error}</p>
          )}
        </div>
      </div>

      {/* Direct access to Zen Breathing */}
      <div className="mt-4 pt-2">
        <button
          type="button"
          onClick={onOpenZenModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/15 px-4 py-3 text-sm font-bold text-teal-500 transition hover:bg-teal-500/25 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
        >
          <Wind className="h-4 w-4" />
          Pausa Zen (30 s)
        </button>
      </div>
    </section>
  );
};

export default GabaWellnessPanel;
