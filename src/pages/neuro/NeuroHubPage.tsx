import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchAchievementTree,
  fetchNeuroStatus,
  selectClaimableAchievementsCountMemo,
} from '../../store/slices/neuroSlice';
import { fetchActivities } from '../../store/slices/activitiesSlice';
import { PlotyIcon } from '../../components/PlotyIcon';
import { FocusTimerPanel } from '../../components/neuro/FocusTimerPanel';
import { GabaWellnessPanel } from '../../components/neuro/GabaWellnessPanel';
import { DailyQuestsPanel } from '../../components/neuro/DailyQuestsPanel';
import { AchievementTreeView } from '../../components/neuro/AchievementTreeView';
import { ZenBreathingModal } from '../../components/neuro/ZenBreathingModal';
import { springConfig } from '../../common/motion/motion-skills';

type NeuroHubTab = 'hub' | 'tree';

const resolveTabFromParam = (tabParam: string | null): NeuroHubTab =>
  tabParam === 'tree' || tabParam === 'achievements' ? 'tree' : 'hub';

export const NeuroHubPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const activitiesCount = useAppSelector(
    (state) => state.activities.activities.length,
  );
  const claimableCount = useAppSelector(selectClaimableAchievementsCountMemo);

  const tabParam = searchParams.get('tab');
  const initialActivityId = searchParams.get('activityId');

  const [activeTab, setActiveTab] = useState<NeuroHubTab>(() =>
    resolveTabFromParam(tabParam),
  );
  const [zenModalOpen, setZenModalOpen] = useState<boolean>(false);

  useEffect(() => {
    dispatch(fetchNeuroStatus());
    dispatch(fetchAchievementTree());
    if (activitiesCount === 0) {
      dispatch(fetchActivities());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  useEffect(() => {
    setActiveTab(resolveTabFromParam(tabParam));
  }, [tabParam]);

  const handleSelectTab = (nextTab: NeuroHubTab) => {
    setActiveTab(nextTab);
    const nextParams = new URLSearchParams(searchParams);
    if (nextTab === 'tree') {
      nextParams.set('tab', 'tree');
    } else {
      nextParams.delete('tab');
    }
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <div className="space-y-6">
      {/* Header explaining the 3 Neurochemical Pillars */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springConfig.tactile}
        className="bg-theme-card text-theme-text border border-theme-border p-6 sm:p-8 rounded-3xl shadow-tactile flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
      >
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-2xl bg-theme-primary/15 border border-theme-primary/30 text-theme-primary text-xs font-black uppercase tracking-wider">
            <PlotyIcon name="solar:bolt-circle-bold-duotone" size={16} />
            <span>Centro Neuro-Productivo Ploty</span>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-theme-primary/30 bg-theme-primary/15 text-theme-primary">
              <PlotyIcon name="solar:bolt-circle-bold-duotone" size={28} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-theme-text">
                Neuro-Hub
              </h1>
              <p className="mt-1 text-sm text-theme-text-secondary max-w-2xl">
                Equilibra tu rendimiento cognitivo combinando recompensas por metas, sprints de enfoque profundo y pausas conscientes de recuperación.
              </p>
            </div>
          </div>

          {/* 3 Semantic Pillars */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-theme-gold/15 border border-theme-gold/40 text-theme-gold text-xs font-black">
              <PlotyIcon name="solar:bolt-bold-duotone" size={14} />
              <span>Dopamina · Impulso y Misiones</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-theme-accent/15 border border-theme-accent/40 text-theme-accent text-xs font-black">
              <PlotyIcon name="solar:stopwatch-bold-duotone" size={14} />
              <span>Noradrenalina · Sprints de Enfoque</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-theme-primary/15 border border-theme-primary/40 text-theme-primary text-xs font-black">
              <PlotyIcon name="solar:meditation-round-bold-duotone" size={14} />
              <span>GABA · Calma y Protección</span>
            </span>
          </div>
        </div>

        {/* Main 2-Tab Selector */}
        <div
          role="tablist"
          aria-label="Secciones de Neuro-Hub"
          className="flex items-center gap-1.5 bg-theme-elevated p-1.5 rounded-2xl border border-theme-border flex-wrap shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hub'}
            onClick={() => handleSelectTab('hub')}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'hub'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
            }`}
          >
            <PlotyIcon name="solar:target-bold-duotone" size={16} />
            <span>Enfoque, Misiones y Calma</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tree'}
            onClick={() => handleSelectTab('tree')}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'tree'
                ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
            }`}
          >
            <PlotyIcon name="solar:cup-star-bold-duotone" size={16} />
            <span>Árbol de Logros</span>
            {claimableCount > 0 && (
              <motion.span
                initial={{ scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={springConfig.tactile}
                className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-black bg-theme-gold text-theme-text-inverse shadow-sm animate-pulse"
                title={`${claimableCount} logro${claimableCount === 1 ? '' : 's'} listo${claimableCount === 1 ? '' : 's'} para reclamar`}
              >
                {claimableCount}
              </motion.span>
            )}
          </button>
        </div>
      </motion.header>

      {/* Active Tab Panel */}
      {activeTab === 'hub' ? (
        <div role="tabpanel" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FocusTimerPanel
              initialActivityId={initialActivityId}
              onOpenZenModal={() => setZenModalOpen(true)}
            />
            <GabaWellnessPanel onOpenZenModal={() => setZenModalOpen(true)} />
          </div>

          <DailyQuestsPanel />
        </div>
      ) : (
        <div role="tabpanel">
          <AchievementTreeView />
        </div>
      )}

      {/* Controlled Zen Breathing Modal */}
      <ZenBreathingModal
        isOpen={zenModalOpen}
        onClose={() => setZenModalOpen(false)}
      />
    </div>
  );
};

export default NeuroHubPage;
