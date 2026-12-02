import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Trophy, Coins, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { dismissRewardNotification } from '../store/slices/gamificationSlice';
import { springConfig } from '../common/motion/motion-skills';
import { PlotyIcon } from './PlotyIcon';

export const RewardToastManager: React.FC = () => {
  const dispatch = useAppDispatch();
  const rewardQueue = useAppSelector((state) => state.gamification.rewardQueue);

  // Auto-dismiss the oldest notification after 4.5 seconds
  useEffect(() => {
    if (rewardQueue.length > 0) {
      const timer = setTimeout(() => {
        dispatch(dismissRewardNotification(rewardQueue[0].id));
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [rewardQueue, dispatch]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4 sm:px-0">
      <AnimatePresence>
        {rewardQueue.map((reward) => (
          <motion.div
            key={reward.id}
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.2 } }}
            transition={springConfig.bouncy}
            className="pointer-events-auto bg-theme-card text-theme-text p-4 rounded-3xl border-2 border-theme-gold/70 shadow-tactile flex flex-col gap-2 relative overflow-hidden"
          >
            {/* Top decorative gradient glow */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-theme-primary via-theme-gold to-theme-accent" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-theme-gold/20 text-theme-gold border border-theme-gold/40 flex items-center justify-center flex-shrink-0">
                  <PlotyIcon name="solar:stars-minimalistic-bold-duotone" size={20} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-black leading-tight text-theme-text">
                    ¡Recompensa Desbloqueada!
                  </h4>
                  <p className="text-xs text-theme-text-secondary line-clamp-1">
                    {reward.title}
                  </p>
                </div>
              </div>

              <button
                onClick={() => dispatch(dismissRewardNotification(reward.id))}
                aria-label="Cerrar notificación"
                className="text-theme-text-muted hover:text-theme-text hover:bg-theme-elevated p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Reward badges */}
            <div className="flex items-center flex-wrap gap-2 mt-1">
              <span className="flex items-center gap-1 px-3 py-1 rounded-xl bg-theme-primary/15 border border-theme-primary/40 text-theme-primary text-xs font-black">
                <Sparkles className="w-3.5 h-3.5" /> +{reward.xp} XP
              </span>

              <span className="flex items-center gap-1 px-3 py-1 rounded-xl bg-theme-gold/15 border border-theme-gold/40 text-theme-gold text-xs font-black">
                <Coins className="w-3.5 h-3.5" /> +{reward.coins} Monedas
              </span>

              {reward.leveledUp && (
                <span className="flex items-center gap-1 px-3 py-1 rounded-xl bg-theme-accent/15 border border-theme-accent/40 text-theme-accent text-xs font-black animate-pulse">
                  <Trophy className="w-3.5 h-3.5" /> ¡Nivel {reward.newLevel || '+1'}!
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
