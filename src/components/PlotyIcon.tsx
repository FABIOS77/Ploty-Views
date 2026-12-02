import React from 'react';
import { Icon } from '@iconify/react';

export const DEFAULT_PLOTY_ICON = 'solar:star-bold-duotone';

/**
 * Pure map translating legacy emoji icons stored in DB into crisp vector Solar Iconify IDs.
 */
export const LEGACY_ICON_MAP: Readonly<Record<string, string>> = Object.freeze({
  '🚀': 'solar:rocket-2-bold-duotone',
  '🎯': 'solar:target-bold-duotone',
  '⚡': 'solar:bolt-bold-duotone',
  '🔥': 'solar:fire-bold-duotone',
  '📚': 'solar:book-2-bold-duotone',
  '💪': 'solar:dumbbell-large-bold-duotone',
  '💧': 'solar:waterdrops-bold-duotone',
  '🎮': 'solar:gamepad-bold-duotone',
  '🧘': 'solar:meditation-round-bold-duotone',
  '🏆': 'solar:cup-star-bold-duotone',
  '🎨': 'solar:palette-bold-duotone',
  '💻': 'solar:laptop-bold-duotone',
  '💡': 'solar:lightbulb-bolt-bold-duotone',
  '💎': 'solar:diamond-bold-duotone',
  '🛡️': 'solar:shield-star-bold-duotone',
  '🛡': 'solar:shield-star-bold-duotone',
  '📦': 'solar:box-bold-duotone',
  '✨': 'solar:stars-minimalistic-bold-duotone',
  '🌟': 'solar:star-shine-bold-duotone',
  '⭐': 'solar:star-bold-duotone',
  '🌱': 'solar:leaf-bold-duotone',
  '👑': 'solar:crown-bold-duotone',
  '🧠': 'solar:cpu-bolt-bold-duotone',
  '📝': 'solar:document-text-bold-duotone',
  '✅': 'solar:check-circle-bold-duotone',
  '🎉': 'solar:confetti-bold-duotone',
  '🪙': 'solar:dollar-minimalistic-bold-duotone',
  '🏃': 'solar:running-round-bold-duotone',
  '🎵': 'solar:music-notes-bold-duotone',
  '📊': 'solar:chart-square-bold-duotone',
});

export interface ProjectIconOption {
  readonly value: string;
  readonly label: string;
}

export const PROJECT_ICON_OPTIONS: readonly ProjectIconOption[] = Object.freeze([
  { value: 'solar:rocket-2-bold-duotone', label: 'Cohete' },
  { value: 'solar:target-bold-duotone', label: 'Objetivo' },
  { value: 'solar:bolt-bold-duotone', label: 'Energía' },
  { value: 'solar:fire-bold-duotone', label: 'Racha' },
  { value: 'solar:lightbulb-bolt-bold-duotone', label: 'Idea' },
  { value: 'solar:diamond-bold-duotone', label: 'Diamante' },
  { value: 'solar:shield-star-bold-duotone', label: 'Escudo' },
  { value: 'solar:box-bold-duotone', label: 'Proyecto' },
  { value: 'solar:laptop-bold-duotone', label: 'Código' },
  { value: 'solar:palette-bold-duotone', label: 'Diseño' },
]);

/**
 * Pure helper that resolves any Iconify ID or legacy emoji into a valid Solar Iconify icon name.
 */
export const resolvePlotyIconName = (name?: string | null): string => {
  if (!name) return DEFAULT_PLOTY_ICON;

  const trimmed = name.trim();
  if (!trimmed) return DEFAULT_PLOTY_ICON;

  if (trimmed.includes(':')) {
    return trimmed;
  }

  const directMatch = LEGACY_ICON_MAP[trimmed];
  if (directMatch) {
    return directMatch;
  }

  const strippedVariation = trimmed.replace(/\uFE0F/g, '');
  const normalizedMatch = LEGACY_ICON_MAP[strippedVariation];
  if (normalizedMatch) {
    return normalizedMatch;
  }

  return DEFAULT_PLOTY_ICON;
};

export interface PlotyIconProps {
  readonly name?: string | null;
  readonly size?: number;
  readonly className?: string;
  readonly ariaLabel?: string;
}

export const PlotyIcon: React.FC<PlotyIconProps> = ({
  name,
  size = 20,
  className,
  ariaLabel,
}) => {
  const resolvedName = resolvePlotyIconName(name);

  return (
    <Icon
      icon={resolvedName}
      width={size}
      height={size}
      className={className}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      role={ariaLabel ? 'img' : undefined}
    />
  );
};
