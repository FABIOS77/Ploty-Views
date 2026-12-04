import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderKanban,
  CheckSquare,
  Award,
  BarChart3,
  Layers,
  User,
} from 'lucide-react';
import { springConfig } from '../common/motion/motion-skills';
import { PlotyIcon } from './PlotyIcon';
import { useAppSelector } from '../store/hooks';
import { selectClaimableAchievementsCountMemo } from '../store/slices/neuroSlice';

interface NavItem {
  to: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  plotyIcon?: string;
  showClaimableBadge?: boolean;
}

const navItems: NavItem[] = [
  { to: '/projects', label: 'Proyectos', icon: FolderKanban },
  { to: '/activities', label: 'Actividades', icon: CheckSquare },
  {
    to: '/neuro',
    label: 'Zona de Flujo',
    plotyIcon: 'solar:bolt-circle-bold-duotone',
    showClaimableBadge: true,
  },
  {
    to: '/ranking',
    label: 'Ranking',
    plotyIcon: 'solar:cup-star-bold-duotone',
  },
  { to: '/shop', label: 'Recompensas', icon: Award },
  { to: '/reports', label: 'Métricas', icon: BarChart3 },
  { to: '/profile', label: 'Mi Perfil', icon: User },
];

export const Sidebar: React.FC = () => {
  const claimableCount = useAppSelector(selectClaimableAchievementsCountMemo);

  return (
    <aside className="w-full md:w-64 bg-theme-card text-theme-text flex flex-col justify-between p-4 md:p-6 md:min-h-[calc(100vh-65px)] border-b md:border-b-0 md:border-r-2 border-theme-border shadow-sm transition-colors">
      <div className="flex flex-col gap-6">
        {/* Navigation Section */}
        <div className="flex items-center gap-2 px-3 text-xs font-black uppercase tracking-widest text-theme-text-muted">
          <Layers className="w-4 h-4 text-theme-primary" />
          <span>Navegación Bento</span>
        </div>

        <nav className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const badgeCount = item.showClaimableBadge ? claimableCount : 0;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative z-0 flex items-center justify-between gap-2 px-4 py-3 rounded-2xl font-bold text-sm transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-theme-primary font-black'
                      : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-elevated'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="sidebarActiveBackground"
                        className="absolute inset-0 bg-theme-primary/15 border-2 border-theme-primary/40 rounded-2xl -z-10 shadow-sm"
                        transition={springConfig.tactile}
                      />
                    )}
                    <span className="flex items-center gap-3 min-w-0">
                      {item.plotyIcon ? (
                        <PlotyIcon
                          name={item.plotyIcon}
                          size={20}
                          className="flex-shrink-0"
                        />
                      ) : IconComponent ? (
                        <IconComponent className="w-5 h-5 flex-shrink-0" />
                      ) : null}
                      <span>{item.label}</span>
                    </span>

                    {badgeCount > 0 && (
                      <motion.span
                        initial={{ scale: 0.75, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={springConfig.tactile}
                        title={`${badgeCount} logro${badgeCount === 1 ? '' : 's'} listo${badgeCount === 1 ? '' : 's'} para reclamar`}
                        aria-label={`${badgeCount} logros listos para reclamar`}
                        className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-black bg-theme-gold text-theme-text-inverse shadow-sm animate-pulse shrink-0"
                      >
                        {badgeCount}
                      </motion.span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Gamification Footer Banner */}
      <div className="hidden md:block mt-8 p-4 rounded-3xl bg-theme-elevated border-2 border-theme-border">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2.5 h-2.5 rounded-full bg-theme-gold animate-ping" />
          <span className="text-[11px] font-black uppercase tracking-wider text-theme-gold">
            Motor Tactile Bento
          </span>
        </div>
        <p className="text-xs text-theme-text-secondary leading-relaxed">
          Diseño Tactile Bento con soporte completo para programación funcional y recompensas inmediatas.
        </p>
      </div>
    </aside>
  );
};
