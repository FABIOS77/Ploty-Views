/**
 * Pure Functional Theme Resolver for Ploty-Views
 * Manages 5 contrasting dynamic themes (2 free base themes + 3 unlockable themes),
 * WCAG AA semantic RGB channel tokens, live previewing, and runtime CSS variable injection.
 */

export type ThemeMode = 'light' | 'dark';

export interface ThemeTokens {
  readonly white: string;
  readonly charcoal: string;
  readonly periwinkle: string;
  readonly coral: string;
  readonly gold: string;
  readonly sage: string;
  readonly canvas: string;
  readonly card: string;
  readonly dark: string;
  readonly primaryColor: string;
  readonly backgroundColor: string;
  readonly accentColor: string;
  readonly goldColor: string;
  readonly textColor: string;
  readonly textDarkColor: string;
  readonly shadow: string;
  readonly glowEffect: boolean;
  readonly confettiColors: readonly string[];
  readonly themeCode: string;
  readonly name: string;

  // Semantic WCAG AA RGB channels ("r g b" without commas)
  readonly mode: ThemeMode;
  readonly rgbCanvas: string;
  readonly rgbCard: string;
  readonly rgbElevated: string;
  readonly rgbTextPrimary: string;
  readonly rgbTextSecondary: string;
  readonly rgbTextMuted: string;
  readonly rgbTextInverse: string;
  readonly rgbBorder: string;
  readonly rgbPrimary: string;
  readonly rgbAccent: string;
  readonly rgbGold: string;
}

/**
 * Pure helper to convert a 6-digit hex color into space-separated RGB channels ("r g b").
 */
export const hexToRgbChannels = (
  hex: string | undefined | null,
  fallback: string,
): string => {
  if (!hex || typeof hex !== 'string') return fallback;
  const normalized = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return fallback;
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
};

/**
 * Pure helper to calculate relative luminance (0 = black, 1 = white) from an "r g b" string.
 */
export const computeRgbRelativeLuminance = (rgbChannels: string): number => {
  const parts = rgbChannels.trim().split(/\s+/).map(Number);
  if (parts.length !== 3 || parts.some((v) => Number.isNaN(v))) return 0;
  const [r, g, b] = parts.map((channel) => {
    const s = Math.max(0, Math.min(255, channel)) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * Free Theme 1 (Base Level 0): Tactile Bento Sage
 * Light sage canvas, pure white tactile cards, crisp dark slate typography and periwinkle accents.
 */
export const THEME_TACTILE_BENTO: Readonly<ThemeTokens> = Object.freeze({
  white: '#FFFFFF',
  charcoal: '#312F30',
  periwinkle: '#7477FF',
  coral: '#F66554',
  gold: '#F9CD61',
  sage: '#C5D4CA',
  canvas: '#C5D4CA',
  card: '#FFFFFF',
  dark: '#312F30',
  primaryColor: '#7477FF',
  backgroundColor: '#C5D4CA',
  accentColor: '#F66554',
  goldColor: '#F9CD61',
  textColor: '#0F172A',
  textDarkColor: '#FFFFFF',
  shadow: '4px 4px 0px 0px #312F30',
  glowEffect: false,
  confettiColors: Object.freeze(['#7477FF', '#F66554', '#F9CD61', '#C5D4CA', '#FFFFFF']),
  themeCode: 'THEME_DEFAULT',
  name: 'Ploty Tactile Bento (Nivel 0)',

  mode: 'light',
  rgbCanvas: '197 212 202',
  rgbCard: '255 255 255',
  rgbElevated: '241 245 249',
  rgbTextPrimary: '15 23 42',
  rgbTextSecondary: '51 65 85',
  rgbTextMuted: '71 85 105',
  rgbTextInverse: '255 255 255',
  rgbBorder: '148 163 184',
  rgbPrimary: '91 94 242',
  rgbAccent: '246 101 84',
  rgbGold: '217 119 6',
});

/**
 * Free Theme 2: Ploty Indigo Core (Classic Dark Obsidian)
 * Deep obsidian navy canvas (#0F172A), Slate 800 cards, high-voltage Indigo & Violet accents.
 */
export const THEME_INDIGO_OBSIDIAN: Readonly<ThemeTokens> = Object.freeze({
  white: '#FFFFFF',
  charcoal: '#090D16',
  periwinkle: '#6366F1',
  coral: '#F43F5E',
  gold: '#F59E0B',
  sage: '#1E293B',
  canvas: '#0F172A',
  card: '#1E293B',
  dark: '#090D16',
  primaryColor: '#6366F1',
  backgroundColor: '#0F172A',
  accentColor: '#818CF8',
  goldColor: '#F59E0B',
  textColor: '#F8FAFC',
  textDarkColor: '#FFFFFF',
  shadow: '4px 4px 0px 0px #6366F1',
  glowEffect: true,
  confettiColors: Object.freeze(['#6366F1', '#818CF8', '#F59E0B', '#38BDF8', '#FFFFFF']),
  themeCode: 'THEME_DEFAULT_PLOTY',
  name: 'Ploty Indigo Core',

  mode: 'dark',
  rgbCanvas: '15 23 42',
  rgbCard: '30 41 59',
  rgbElevated: '40 53 72',
  rgbTextPrimary: '248 250 252',
  rgbTextSecondary: '203 213 225',
  rgbTextMuted: '148 163 184',
  rgbTextInverse: '15 23 42',
  rgbBorder: '51 65 85',
  rgbPrimary: '129 140 248',
  rgbAccent: '244 63 94',
  rgbGold: '245 158 11',
});

/**
 * Unlockable Theme: Cyberpunk Neon Overdrive (Level 2, 100 coins)
 */
export const THEME_CYBERPUNK_NEON: Readonly<ThemeTokens> = Object.freeze({
  white: '#FFFFFF',
  charcoal: '#05060A',
  periwinkle: '#00F0FF',
  coral: '#FF007F',
  gold: '#FCEE09',
  sage: '#121526',
  canvas: '#090A10',
  card: '#121526',
  dark: '#05060A',
  primaryColor: '#00F0FF',
  backgroundColor: '#090A10',
  accentColor: '#FF007F',
  goldColor: '#FCEE09',
  textColor: '#E2E8F0',
  textDarkColor: '#FFFFFF',
  shadow: '0 0 18px rgba(0, 240, 255, 0.45)',
  glowEffect: true,
  confettiColors: Object.freeze(['#00F0FF', '#FF007F', '#FCEE09', '#7928CA', '#FFFFFF']),
  themeCode: 'THEME_CYBERPUNK_NEON',
  name: 'Cyberpunk Neon Overdrive',

  mode: 'dark',
  rgbCanvas: '9 10 16',
  rgbCard: '18 21 38',
  rgbElevated: '29 34 61',
  rgbTextPrimary: '226 232 240',
  rgbTextSecondary: '184 197 219',
  rgbTextMuted: '142 157 184',
  rgbTextInverse: '9 10 16',
  rgbBorder: '43 51 89',
  rgbPrimary: '0 240 255',
  rgbAccent: '255 0 127',
  rgbGold: '252 238 9',
});

/**
 * Unlockable Theme: Solar Flare Executive (Level 3, 250 coins)
 */
export const THEME_SOLAR_GOLD: Readonly<ThemeTokens> = Object.freeze({
  white: '#FFFFFF',
  charcoal: '#0E0C0A',
  periwinkle: '#F59E0B',
  coral: '#EF4444',
  gold: '#FDE047',
  sage: '#241F1A',
  canvas: '#181512',
  card: '#241F1A',
  dark: '#0E0C0A',
  primaryColor: '#F59E0B',
  backgroundColor: '#181512',
  accentColor: '#EF4444',
  goldColor: '#FDE047',
  textColor: '#FEF3C7',
  textDarkColor: '#FFFFFF',
  shadow: '4px 4px 0px 0px #F59E0B',
  glowEffect: true,
  confettiColors: Object.freeze(['#F59E0B', '#EF4444', '#FDE047', '#D97706', '#FFFFFF']),
  themeCode: 'THEME_SOLAR_GOLD',
  name: 'Solar Flare Executive',

  mode: 'dark',
  rgbCanvas: '24 21 18',
  rgbCard: '36 31 26',
  rgbElevated: '51 44 36',
  rgbTextPrimary: '254 243 199',
  rgbTextSecondary: '229 211 179',
  rgbTextMuted: '184 163 130',
  rgbTextInverse: '24 21 18',
  rgbBorder: '74 63 50',
  rgbPrimary: '245 158 11',
  rgbAccent: '239 68 68',
  rgbGold: '253 224 71',
});

/**
 * Unlockable Theme: Emerald Matrix Hacker (Level 4, 400 coins)
 */
export const THEME_EMERALD_MATRIX: Readonly<ThemeTokens> = Object.freeze({
  white: '#FFFFFF',
  charcoal: '#030A07',
  periwinkle: '#10B981',
  coral: '#34D399',
  gold: '#A7F3D0',
  sage: '#0D261B',
  canvas: '#06140E',
  card: '#0D261B',
  dark: '#030A07',
  primaryColor: '#10B981',
  backgroundColor: '#06140E',
  accentColor: '#34D399',
  goldColor: '#A7F3D0',
  textColor: '#D1FAE5',
  textDarkColor: '#FFFFFF',
  shadow: '0 0 15px rgba(16, 185, 129, 0.5)',
  glowEffect: true,
  confettiColors: Object.freeze(['#10B981', '#34D399', '#A7F3D0', '#059669', '#FFFFFF']),
  themeCode: 'THEME_EMERALD_MATRIX',
  name: 'Emerald Matrix Hacker',

  mode: 'dark',
  rgbCanvas: '6 20 14',
  rgbCard: '13 38 27',
  rgbElevated: '20 56 40',
  rgbTextPrimary: '209 250 229',
  rgbTextSecondary: '167 243 208',
  rgbTextMuted: '110 231 183',
  rgbTextInverse: '3 10 7',
  rgbBorder: '30 77 56',
  rgbPrimary: '16 185 129',
  rgbAccent: '52 211 153',
  rgbGold: '167 243 208',
});

export const THEME_DEFAULT = THEME_TACTILE_BENTO;
export const THEME_DEFAULT_PLOTY = THEME_INDIGO_OBSIDIAN;
export const THEME_INDIGO_CORE = THEME_INDIGO_OBSIDIAN;

export const THEME_CATALOG_REGISTRY: Record<string, Readonly<ThemeTokens>> = {
  // Free Theme 1 aliases
  THEME_DEFAULT: THEME_TACTILE_BENTO,
  THEME_TACTILE_BENTO: THEME_TACTILE_BENTO,
  DEFAULT: THEME_TACTILE_BENTO,

  // Free Theme 2 aliases
  THEME_DEFAULT_PLOTY: THEME_INDIGO_OBSIDIAN,
  THEME_INDIGO_CORE: THEME_INDIGO_OBSIDIAN,
  THEME_CLASSIC_DARK: THEME_INDIGO_OBSIDIAN,
  THEME_DARK: THEME_INDIGO_OBSIDIAN,

  // Unlockable themes
  THEME_CYBERPUNK_NEON,
  THEME_CYBERPUNK: THEME_CYBERPUNK_NEON,
  THEME_SOLAR_GOLD,
  THEME_SOLAR_FLARE: THEME_SOLAR_GOLD,
  THEME_EMERALD_MATRIX,
  THEME_MATRIX: THEME_EMERALD_MATRIX,
};

export const LEVEL_0_PALETTE = THEME_TACTILE_BENTO;

/**
 * Pure function to resolve active theme tokens from user's equipped theme object or code
 */
export const resolveThemeTokens = (
  equippedTheme?: {
    code?: string;
    metadata?: any;
  } | null,
): Readonly<ThemeTokens> => {
  if (!equippedTheme || !equippedTheme.code) {
    return LEVEL_0_PALETTE;
  }

  const registered = THEME_CATALOG_REGISTRY[equippedTheme.code];
  if (registered) {
    return registered;
  }

  const meta = equippedTheme.metadata || {};
  const rgbCanvas = hexToRgbChannels(meta.backgroundColor, LEVEL_0_PALETTE.rgbCanvas);
  const isDarkCanvas = computeRgbRelativeLuminance(rgbCanvas) < 0.25;
  const basePalette = isDarkCanvas ? THEME_INDIGO_OBSIDIAN : LEVEL_0_PALETTE;

  return Object.freeze({
    ...basePalette,
    primaryColor: meta.primaryColor || basePalette.primaryColor,
    backgroundColor: meta.backgroundColor || basePalette.backgroundColor,
    accentColor: meta.accentColor || basePalette.accentColor,
    goldColor: meta.goldColor || basePalette.goldColor,
    canvas: meta.backgroundColor || basePalette.canvas,
    card: meta.cardColor || basePalette.card,
    dark: meta.darkColor || basePalette.dark,
    shadow: meta.shadow || basePalette.shadow,
    glowEffect: Boolean(meta.glowEffect),
    themeCode: equippedTheme.code,
    name: equippedTheme.code,
    mode: isDarkCanvas ? 'dark' : 'light',
    rgbCanvas,
    rgbCard: hexToRgbChannels(meta.cardColor, basePalette.rgbCard),
    rgbPrimary: hexToRgbChannels(meta.primaryColor, basePalette.rgbPrimary),
    rgbAccent: hexToRgbChannels(meta.accentColor, basePalette.rgbAccent),
    rgbGold: hexToRgbChannels(meta.goldColor, basePalette.rgbGold),
  });
};

/**
 * Helper to apply tokens (hex legacy + semantic RGB channels + theme mode) to HTML root element
 */
export const applyThemeToDocument = (tokens: ThemeTokens) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  // Legacy hex variables (kept for full backwards compatibility with charts & reports)
  root.style.setProperty('--ploty-white', tokens.white);
  root.style.setProperty('--ploty-charcoal', tokens.charcoal);
  root.style.setProperty('--ploty-periwinkle', tokens.primaryColor);
  root.style.setProperty('--ploty-coral', tokens.accentColor);
  root.style.setProperty('--ploty-gold', tokens.goldColor);
  root.style.setProperty('--ploty-sage', tokens.canvas);
  root.style.setProperty('--ploty-canvas', tokens.canvas);
  root.style.setProperty('--ploty-card', tokens.card);
  root.style.setProperty('--ploty-dark', tokens.dark);
  root.style.setProperty('--ploty-primary', tokens.primaryColor);
  root.style.setProperty('--ploty-accent', tokens.accentColor);
  root.style.setProperty('--ploty-text', tokens.textColor);
  root.style.setProperty('--ploty-shadow', tokens.shadow);

  // Semantic WCAG AA RGB channels
  root.style.setProperty('--ploty-rgb-canvas', tokens.rgbCanvas);
  root.style.setProperty('--ploty-rgb-card', tokens.rgbCard);
  root.style.setProperty('--ploty-rgb-elevated', tokens.rgbElevated);
  root.style.setProperty('--ploty-rgb-text-primary', tokens.rgbTextPrimary);
  root.style.setProperty('--ploty-rgb-text-secondary', tokens.rgbTextSecondary);
  root.style.setProperty('--ploty-rgb-text-muted', tokens.rgbTextMuted);
  root.style.setProperty('--ploty-rgb-text-inverse', tokens.rgbTextInverse);
  root.style.setProperty('--ploty-rgb-border', tokens.rgbBorder);
  root.style.setProperty('--ploty-rgb-primary', tokens.rgbPrimary);
  root.style.setProperty('--ploty-rgb-accent', tokens.rgbAccent);
  root.style.setProperty('--ploty-rgb-gold', tokens.rgbGold);

  // Document theme mode & native browser form control color scheme
  root.setAttribute('data-theme-mode', tokens.mode);
  root.style.colorScheme = tokens.mode;
};
