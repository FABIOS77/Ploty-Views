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

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { to: '/projects', label: 'Proyectos', icon: FolderKanban },
  { to: '/activities', label: 'Actividades', icon: CheckSquare },
  { to: '/shop', label: 'Recompensas', icon: Award },
  { to: '/reports', label: 'Métricas', icon: BarChart3 },
  { to: '/profile', label: 'Mi Perfil', icon: User },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-full md:w-64 bg-theme-card text-theme-text flex flex-col justify-between p-4 md:p-6 md:min-h-[calc(100vh-65px)] border-b md:border-b-0 md:border-r-2 border-theme-border shadow-sm transition-colors">
      <div className="flex flex-col gap-6">
        {/* Navigation Section */}
        <div className="flex items-center gap-2 px-3 text-xs font-black uppercase tracking-widest text-theme-text-muted">
          <Layers className="w-4 h-4 text-theme-primary" />
          <span>Navegación Bento</span>
        </div>

        <nav className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative z-0 flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all whitespace-nowrap ${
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
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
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
          Diseño Tactile Bento con soporte completo para programación funcional y recompensas dopamínicas.
        </p>
      </div>
    </aside>
  );
};
