import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface PodiumFireEffectProps {
  rank: 1 | 2 | 3;
  className?: string;
  children: React.ReactNode;
}

interface FirePalette {
  readonly outerStop: string;
  readonly midStop: string;
  readonly coreStop: string;
  readonly crownHeightClass: string;
  readonly auraHeightClass: string;
  readonly borderAccentClass: string;
  readonly baseOpacity: number;
  readonly peakOpacity: number;
  readonly duration: number;
  readonly hasEmbers: boolean;
}

const FIRE_PALETTES: Readonly<Record<1 | 2 | 3, FirePalette>> = Object.freeze({
  1: {
    outerStop: '#FB923C',
    midStop: '#F59E0B',
    coreStop: '#FDE047',
    crownHeightClass: 'h-12',
    auraHeightClass: 'h-10',
    borderAccentClass: 'border-theme-gold/60',
    baseOpacity: 0.78,
    peakOpacity: 1,
    duration: 2.1,
    hasEmbers: true,
  },
  2: {
    outerStop: '#38BDF8',
    midStop: '#38BDF8',
    coreStop: '#E2E8F0',
    crownHeightClass: 'h-9',
    auraHeightClass: 'h-8',
    borderAccentClass: 'border-theme-accent/45',
    baseOpacity: 0.52,
    peakOpacity: 0.76,
    duration: 2.8,
    hasEmbers: false,
  },
  3: {
    outerStop: '#D97706',
    midStop: '#D97706',
    coreStop: '#FDBA74',
    crownHeightClass: 'h-8',
    auraHeightClass: 'h-7',
    borderAccentClass: 'border-theme-primary/40',
    baseOpacity: 0.48,
    peakOpacity: 0.72,
    duration: 3.1,
    hasEmbers: false,
  },
});

export const PodiumFireEffect: React.FC<PodiumFireEffectProps> = ({
  rank,
  className = '',
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const rawId = useId();
  const safeId = rawId.replace(/:/g, '');
  const palette = FIRE_PALETTES[rank];

  const outerGradId = `podium-fire-outer-${rank}-${safeId}`;
  const midGradId = `podium-fire-mid-${rank}-${safeId}`;
  const coreGradId = `podium-fire-core-${rank}-${safeId}`;
  const auraGradId = `podium-fire-aura-${rank}-${safeId}`;
  const haloGradId = `podium-fire-halo-${rank}-${safeId}`;

  return (
    <div
      className={`relative pt-7 ${className}`}
      data-podium-rank={rank}
    >
      {/* Top Radial Glow Halo (GPU opacity & scale only) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 z-0 h-16 will-change-transform"
        initial={false}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                opacity: [palette.baseOpacity * 0.45, palette.peakOpacity * 0.65, palette.baseOpacity * 0.45],
                scale: [0.96, 1.04, 0.96],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: palette.duration * 1.15,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        <svg
          viewBox="0 0 240 64"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={haloGradId} cx="50%" cy="75%" r="55%">
              <stop offset="0%" stopColor={palette.coreStop} stopOpacity="0.65" />
              <stop offset="50%" stopColor={palette.midStop} stopOpacity="0.32" />
              <stop offset="100%" stopColor={palette.outerStop} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="48" rx="112" ry="30" fill={`url(#${haloGradId})`} />
        </svg>
      </motion.div>

      {/* Top Layered Crown Flames (SVG + GPU transform/opacity only) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-3 top-0 z-10 overflow-visible ${palette.crownHeightClass}`}
      >
        <svg
          viewBox="0 0 240 56"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={outerGradId} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={palette.outerStop} stopOpacity="0.85" />
              <stop offset="55%" stopColor={palette.midStop} stopOpacity="0.5" />
              <stop offset="100%" stopColor={palette.coreStop} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={midGradId} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={palette.midStop} stopOpacity="0.92" />
              <stop offset="65%" stopColor={palette.coreStop} stopOpacity="0.58" />
              <stop offset="100%" stopColor={palette.coreStop} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={coreGradId} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={palette.coreStop} stopOpacity="0.95" />
              <stop offset="70%" stopColor={palette.midStop} stopOpacity="0.45" />
              <stop offset="100%" stopColor={palette.coreStop} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Layer 1: Outer Flame Wave */}
          <motion.g
            style={{ transformOrigin: '120px 56px' }}
            initial={false}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scaleY: [0.9, 1.08, 0.94, 1.05, 0.9],
                    y: [1, -2.5, 0.5, -1.5, 1],
                    opacity: [
                      palette.baseOpacity * 0.72,
                      palette.peakOpacity * 0.88,
                      palette.baseOpacity * 0.78,
                      palette.peakOpacity * 0.85,
                      palette.baseOpacity * 0.72,
                    ],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: palette.duration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <path
              d="M12,56 C24,34 38,44 52,24 C64,38 78,16 96,28 C108,8 120,2 132,12 C146,24 156,14 172,26 C188,16 200,38 214,26 C222,38 228,46 232,56 Z"
              fill={`url(#${outerGradId})`}
            />
          </motion.g>

          {/* Layer 2: Mid Flame Tongues */}
          <motion.g
            style={{ transformOrigin: '120px 56px' }}
            initial={false}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scaleY: [1.04, 0.88, 1.1, 0.94, 1.04],
                    y: [-1.5, 1, -2.5, 0, -1.5],
                    opacity: [
                      palette.peakOpacity * 0.85,
                      palette.baseOpacity * 0.68,
                      palette.peakOpacity * 0.92,
                      palette.baseOpacity * 0.75,
                      palette.peakOpacity * 0.85,
                    ],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: palette.duration * 0.84,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <path
              d="M36,56 C48,38 62,46 76,28 C88,42 102,16 118,10 C134,20 144,34 158,20 C172,34 186,28 202,56 Z"
              fill={`url(#${midGradId})`}
            />
          </motion.g>

          {/* Layer 3: Inner Bright Core */}
          <motion.g
            style={{ transformOrigin: '120px 56px' }}
            initial={false}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scaleY: [0.92, 1.12, 0.95, 1.06, 0.92],
                    y: [0.5, -2, 0, -1, 0.5],
                    opacity: [
                      palette.baseOpacity * 0.8,
                      palette.peakOpacity,
                      palette.baseOpacity * 0.85,
                      palette.peakOpacity * 0.95,
                      palette.baseOpacity * 0.8,
                    ],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: palette.duration * 0.72,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <path
              d="M72,56 C84,42 96,44 108,24 C116,14 124,14 132,24 C144,42 154,40 168,56 Z"
              fill={`url(#${coreGradId})`}
            />
          </motion.g>

          {/* Subtle Rising Embers for Rank 1 */}
          {palette.hasEmbers && !prefersReducedMotion && (
            <g>
              <motion.circle
                cx="78"
                cy="24"
                r="2.2"
                fill={palette.coreStop}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: [-2, -16], opacity: [0, 0.9, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut', delay: 0.2 }}
              />
              <motion.circle
                cx="122"
                cy="16"
                r="2.6"
                fill={palette.coreStop}
                initial={{ y: 4, opacity: 0 }}
                animate={{ y: [-4, -18], opacity: [0, 1, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut', delay: 0.7 }}
              />
              <motion.circle
                cx="162"
                cy="26"
                r="2"
                fill={palette.midStop}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: [-2, -15], opacity: [0, 0.85, 0] }}
                transition={{ duration: 2.0, repeat: Infinity, ease: 'easeOut', delay: 1.1 }}
              />
            </g>
          )}
        </svg>
      </div>

      {/* Main Card Surface Container */}
      <div
        className={`relative z-20 rounded-2xl border bg-theme-card transition-transform duration-200 ${palette.borderAccentClass}`}
      >
        {children}
      </div>

      {/* Bottom Flame Aura (GPU scale & opacity only) */}
      <motion.div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-3 -bottom-2 z-0 will-change-transform ${palette.auraHeightClass}`}
        initial={false}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scaleY: [0.92, 1.08, 0.92],
                scaleX: [0.97, 1.03, 0.97],
                opacity: [palette.baseOpacity * 0.5, palette.peakOpacity * 0.72, palette.baseOpacity * 0.5],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: palette.duration * 1.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        <svg
          viewBox="0 0 240 44"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={auraGradId} cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor={palette.coreStop} stopOpacity="0.62" />
              <stop offset="45%" stopColor={palette.midStop} stopOpacity="0.34" />
              <stop offset="100%" stopColor={palette.outerStop} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="20" rx="114" ry="20" fill={`url(#${auraGradId})`} />
        </svg>
      </motion.div>
    </div>
  );
};

export default PodiumFireEffect;
