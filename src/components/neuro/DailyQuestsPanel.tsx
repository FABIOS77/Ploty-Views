import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Coins, Sparkles, Zap } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import type { DailyQuest } from '../../store/slices/neuroSlice';
import { PlotyIcon } from '../PlotyIcon';

export interface DailyQuestsPanelProps {
  className?: string;
}

const formatResetClock = (totalSeconds: number): string => {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
};

const resolveQuestIconName = (quest: DailyQuest): string => {
  const signature = `${quest.category ?? ''} ${quest.code ?? ''} ${quest.id ?? ''} ${quest.title ?? ''}`.toLowerCase();
  if (
    signature.includes('focus') ||
    signature.includes('foco') ||
    signature.includes('noradrenal')
  ) {
    return 'solar:target-bold-duotone';
  }
  if (
    signature.includes('quant') ||
    signature.includes('cuant') ||
    signature.includes('counter') ||
    signature.includes('meta')
  ) {
    return 'solar:chart-square-bold-duotone';
  }
  if (
    signature.includes('zen') ||
    signature.includes('gaba') ||
    signature.includes('calm')
  ) {
    return 'solar:meditation-round-bold-duotone';
  }
  return 'solar:bolt-bold-duotone';
};

export const DailyQuestsPanel: React.FC<DailyQuestsPanelProps> = ({
  className = '',
}) => {
  const { dailyQuests, loading } = useAppSelector((state) => state.neuro);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    dailyQuests?.secondsUntilReset ?? 0,
  );

  useEffect(() => {
    setSecondsLeft(Math.max(0, Math.floor(dailyQuests?.secondsUntilReset ?? 0)));
  }, [dailyQuests?.secondsUntilReset]);

  useEffect(() => {
    if (!dailyQuests) return;
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [dailyQuests]);

  const quests = dailyQuests?.quests ?? [];

  return (
    <section
      aria-label="Misiones Relámpago Diarias"
      className={`rounded-2xl border border-theme-border bg-theme-card p-5 shadow-sm transition-colors sm:p-6 ${className}`}
    >
      {/* Header + live UTC reset clock */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-theme-primary/30 bg-theme-primary/15 text-theme-primary">
            <PlotyIcon name="solar:bolt-bold-duotone" size={24} />
          </div>
          <div>
            <h2 className="text-base font-bold text-theme-text sm:text-lg">
              Retos Relámpago del Día
            </h2>
            <p className="text-xs text-theme-text-secondary">
              Objetivos dinámicos de dopamina y enfoque que se renuevan cada 24 h UTC.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-theme-border bg-theme-elevated px-3.5 py-2 text-xs font-semibold text-theme-text">
          <Clock className="h-4 w-4 text-theme-primary" />
          <span className="text-theme-text-muted">Reinicio UTC:</span>
          <span className="font-mono text-sm font-bold tabular-nums text-theme-text">
            {formatResetClock(secondsLeft)}
          </span>
        </div>
      </div>

      {/* Content */}
      {loading && quests.length === 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-2xl border border-theme-border bg-theme-elevated p-4"
            />
          ))}
        </div>
      ) : quests.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-theme-border bg-theme-elevated p-6 text-center text-sm text-theme-text-secondary">
          Aún no hay retos relámpago activos para hoy. Vuelve a sincronizar en unos instantes.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {quests.map((quest) => {
            const targetValue = Math.max(1, Number(quest.target ?? 1));
            const currentValue = Number(quest.current ?? quest.progress ?? 0);
            const isDone = Boolean(
              quest.isCompleted ?? quest.completed ?? currentValue >= targetValue,
            );
            const clampedCurrent = Math.min(currentValue, targetValue);
            const progressPercent = Math.min(
              100,
              Math.max(0, Math.round((clampedCurrent / targetValue) * 100)),
            );

            const xpReward = Number(quest.xpReward ?? quest.xp ?? 0);
            const coinReward = Number(quest.coinReward ?? quest.coins ?? 0);

            return (
              <article
                key={quest.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                  isDone
                    ? 'border-emerald-500/60 bg-emerald-500/5 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-500/30'
                    : 'border-theme-border bg-theme-elevated hover:border-theme-primary/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isDone
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                          : 'border-theme-border bg-theme-card text-theme-primary'
                      }`}
                    >
                      <PlotyIcon name={resolveQuestIconName(quest)} size={22} />
                    </div>

                    {isDone ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-card px-2.5 py-0.5 text-[11px] font-semibold text-theme-text-muted">
                        <Sparkles className="h-3 w-3 text-theme-accent" />
                        En progreso
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-theme-text">
                    {quest.title}
                  </h3>
                  {quest.description && (
                    <p className="mt-1 text-xs leading-relaxed text-theme-text-secondary">
                      {quest.description}
                    </p>
                  )}
                </div>

                {/* Progress & Rewards */}
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-theme-text-muted">
                        Progreso
                      </span>
                      <span className="font-bold tabular-nums text-theme-text">
                        {currentValue} / {targetValue}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-theme-canvas">
                      <motion.div
                        className={`h-full rounded-full ${
                          isDone
                            ? 'bg-emerald-500'
                            : 'bg-gradient-to-r from-theme-primary to-theme-accent'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                      />
                    </div>
                  </div>

                  {/* Reward tags */}
                  <div className="flex flex-wrap items-center gap-2">
                    {xpReward > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-theme-primary/30 bg-theme-primary/10 px-2 py-0.5 text-[11px] font-bold text-theme-primary">
                        <Zap className="h-3 w-3" />
                        +{xpReward} XP
                      </span>
                    )}
                    {coinReward > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-theme-gold/35 bg-theme-gold/10 px-2 py-0.5 text-[11px] font-bold text-theme-gold">
                        <Coins className="h-3 w-3" />
                        +{coinReward} Monedas
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default DailyQuestsPanel;
