import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Coins, Shield, Sparkles, LogOut } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';
import { springConfig } from '../common/motion/motion-skills';

export const NavbarHUD: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { catalog, equippedFrame, equippedTitle, equippedMedal } = useAppSelector(
    (state) => state.gamification,
  );
  const [avatarBroken, setAvatarBroken] = useState(false);

  useEffect(() => {
    setAvatarBroken(false);
  }, [user?.avatarUrl]);

  if (!user) return null;

  const level = user.level || 1;
  const xp = user.xp || 0;
  const coins = user.coins || 0;
  const streak = user.currentStreak || 0;

  const progressPercent =
    user.progressToNextLevelPercent ??
    user.progressPercent ??
    (user.nextLevelXp && user.nextLevelXp > (user.currentLevelBaseXp ?? 0)
      ? Math.round(
          Math.min(
            Math.max(
              (xp - (user.currentLevelBaseXp ?? 0)) /
                (user.nextLevelXp - (user.currentLevelBaseXp ?? 0)),
              0,
            ),
            1,
          ) * 100,
        )
      : 0);

  const activeFrame =
    user.equippedFrame ||
    equippedFrame ||
    (user.equippedFrameId
      ? catalog.find((i) => i.id === user.equippedFrameId) || {
          id: user.equippedFrameId,
          code: 'EQUIPPED_FRAME',
          name: 'Marco Equipado',
        }
      : null);

  const activeTitle =
    user.equippedTitle ||
    equippedTitle ||
    (user.equippedTitleId
      ? catalog.find((i) => i.id === user.equippedTitleId) || null
      : null);

  const activeMedal =
    user.equippedMedal ||
    equippedMedal ||
    (user.equippedMedalId
      ? catalog.find((i) => i.id === user.equippedMedalId) || null
      : null);

  const userInitials = (user.username || 'PL')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const showAvatarImage = Boolean(user.avatarUrl) && !avatarBroken;

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 py-2.5 bg-theme-card text-theme-text border-b-2 border-theme-border shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3 h-full select-none">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-theme-primary to-theme-accent flex items-center justify-center shadow-tactile-sm border-2 border-theme-border/40 shrink-0">
            <Sparkles className="w-5 h-5 text-theme-text-inverse" />
          </div>
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-wider text-theme-text leading-none font-sans">
                PLOTY
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-theme-primary/15 border border-theme-primary/40 text-[9px] font-black tracking-widest text-theme-primary uppercase leading-none">
                BENTO
              </span>
            </div>
            <span className="text-[10px] font-extrabold tracking-widest text-theme-text-secondary uppercase leading-none mt-1">
              Tactile HUD
            </span>
          </div>
        </div>

        {/* Center Gamified HUD Counters */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
          {/* Level Badge with Animated XP Bar */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            transition={springConfig.tactile}
            className="flex items-center gap-2.5 sm:gap-3 bg-theme-elevated px-3 sm:px-3.5 py-1.5 rounded-2xl border-2 border-theme-border shadow-sm text-theme-text"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-theme-primary text-theme-text-inverse font-black text-sm shadow-sm border border-theme-primary/40 shrink-0">
              L{level}
            </div>
            <div className="flex flex-col min-w-[85px] sm:min-w-[120px]">
              <div className="flex justify-between items-center text-[11px] font-black text-theme-text-secondary mb-1 leading-none">
                <span>XP Progress</span>
                <span className="text-theme-primary">{progressPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-theme-canvas/60 overflow-hidden border border-theme-border/50">
                <motion.div
                  className="h-full bg-gradient-to-r from-theme-primary to-theme-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          </motion.div>

          {/* Streak Flame */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={springConfig.tactile}
            className="flex items-center gap-1.5 bg-theme-accent/15 border-2 border-theme-accent/50 px-3 sm:px-3.5 py-1.5 rounded-2xl text-theme-text shadow-sm font-black"
            title={`${streak} Días de Racha Activa`}
          >
            <Flame className="w-5 h-5 fill-theme-accent text-theme-accent animate-bounce shrink-0" />
            <span className="font-black text-sm text-theme-text">{streak}</span>
            <span className="text-[10px] uppercase font-black tracking-wider text-theme-text-secondary hidden sm:inline">
              DÍAS
            </span>
          </motion.div>

          {/* Coins Pill */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={springConfig.tactile}
            className="flex items-center gap-1.5 bg-theme-gold/15 border-2 border-theme-gold/50 px-3 sm:px-3.5 py-1.5 rounded-2xl text-theme-text shadow-sm font-black"
            title={`${coins} Monedas Ploty`}
          >
            <Coins className="w-5 h-5 text-theme-gold shrink-0" />
            <span className="font-black text-sm text-theme-text">{coins}</span>
          </motion.div>

          {/* Equipped Medal Pill */}
          {activeMedal && (
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={springConfig.tactile}
              className="flex items-center gap-1.5 bg-theme-primary/15 border-2 border-theme-primary/50 px-3 py-1.5 rounded-2xl text-theme-text shadow-sm font-black"
              title={`Medalla Equipada: ${activeMedal.name}`}
            >
              <Shield className="w-4 h-4 fill-theme-primary/30 text-theme-primary shrink-0" />
              <span className="font-black text-xs truncate max-w-[120px] text-theme-text">
                {activeMedal.name}
              </span>
            </motion.div>
          )}
        </div>

        {/* User Profile Pill with Avatar Frame & Title */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/profile"
            title="Ver mi perfil"
            aria-label="Ver mi perfil"
            className="group flex items-center gap-2.5 bg-theme-elevated hover:bg-theme-elevated/80 px-3 sm:px-3.5 py-1.5 rounded-2xl border-2 border-theme-border hover:border-theme-primary shadow-sm text-theme-text transition-all cursor-pointer overflow-visible"
          >
            {/* Avatar with optional animated Avatar Frame */}
            <div className="relative shrink-0 overflow-visible">
              {activeFrame ? (
                <div
                  className="p-0.5 rounded-full bg-gradient-to-tr from-theme-primary via-theme-accent to-theme-gold shadow-sm ring-2 ring-theme-gold/60"
                  title={`Marco equipado: ${activeFrame.name}`}
                >
                  {showAvatarImage ? (
                    <img
                      src={user.avatarUrl!}
                      alt={user.username}
                      onError={() => setAvatarBroken(true)}
                      className="w-8 h-8 rounded-full object-cover block"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-theme-primary flex items-center justify-center text-theme-text-inverse font-black text-xs select-none">
                      {userInitials}
                    </div>
                  )}
                </div>
              ) : showAvatarImage ? (
                <img
                  src={user.avatarUrl!}
                  alt={user.username}
                  onError={() => setAvatarBroken(true)}
                  className="w-8 h-8 rounded-full object-cover border-2 border-theme-primary block"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-theme-primary/20 border-2 border-theme-primary flex items-center justify-center text-theme-text font-black text-xs select-none">
                  {userInitials}
                </div>
              )}
            </div>

            {/* Username, Equipped Title & Medal indicator */}
            <div className="flex flex-col text-left justify-center min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xs text-theme-text leading-none truncate max-w-[110px] sm:max-w-[150px] group-hover:text-theme-primary transition-colors">
                  {user.username}
                </span>
                {activeMedal && (
                  <span
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-theme-primary/20 border border-theme-primary/50 text-[9px] font-black text-theme-primary leading-none"
                    title={`Medalla: ${activeMedal.name}`}
                  >
                    <Shield className="w-2.5 h-2.5 fill-theme-primary/30 text-theme-primary" />
                  </span>
                )}
              </div>
              {activeTitle ? (
                <span className="text-[10px] font-black uppercase tracking-wider text-theme-gold leading-none mt-1 truncate max-w-[120px] sm:max-w-[160px]">
                  {activeTitle.name}
                </span>
              ) : (
                <span className="text-[10px] font-extrabold text-theme-text-secondary leading-none mt-1">
                  Jugador Nivel {level}
                </span>
              )}
            </div>
          </Link>

          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(logout())}
            title="Cerrar sesión"
            className="p-2 rounded-2xl bg-theme-accent/15 hover:bg-theme-accent/25 text-theme-accent border-2 border-theme-accent/40 transition-colors cursor-pointer shadow-sm"
          >
            <LogOut className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </header>
  );
};
