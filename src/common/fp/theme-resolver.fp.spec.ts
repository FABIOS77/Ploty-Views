import { describe, it, expect } from 'vitest';
import {
  LEVEL_0_PALETTE,
  THEME_TACTILE_BENTO,
  THEME_INDIGO_OBSIDIAN,
  THEME_CYBERPUNK_NEON,
  THEME_SOLAR_GOLD,
  THEME_EMERALD_MATRIX,
  THEME_CRIMSON_RUBY,
  THEME_ROYAL_EMERALD,
  THEME_AMETHYST_AURA,
  resolveThemeTokens,
  applyThemeToDocument,
  computeRgbRelativeLuminance,
  type ThemeTokens,
} from './theme-resolver.fp';

const RGB_CHANNEL_REGEX = /^\d{1,3} \d{1,3} \d{1,3}$/;

const ALL_EIGHT_THEMES: readonly ThemeTokens[] = [
  THEME_TACTILE_BENTO,
  THEME_INDIGO_OBSIDIAN,
  THEME_CYBERPUNK_NEON,
  THEME_SOLAR_GOLD,
  THEME_EMERALD_MATRIX,
  THEME_CRIMSON_RUBY,
  THEME_ROYAL_EMERALD,
  THEME_AMETHYST_AURA,
];

const computeContrastRatio = (rgbA: string, rgbB: string): number => {
  const lumA = computeRgbRelativeLuminance(rgbA);
  const lumB = computeRgbRelativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
};

describe('Frontend Theme Resolver (theme-resolver.fp.ts)', () => {
  it('provides the official Level 0 Tactile Bento palette tokens', () => {
    expect(LEVEL_0_PALETTE.white).toBe('#FFFFFF');
    expect(LEVEL_0_PALETTE.charcoal).toBe('#312F30');
    expect(LEVEL_0_PALETTE.primaryColor).toBe('#7477FF');
    expect(LEVEL_0_PALETTE.accentColor).toBe('#F66554');
    expect(LEVEL_0_PALETTE.goldColor).toBe('#F9CD61');
    expect(LEVEL_0_PALETTE.canvas).toBe('#C5D4CA');
    expect(LEVEL_0_PALETTE.card).toBe('#FFFFFF');
    expect(LEVEL_0_PALETTE.themeCode).toBe('THEME_DEFAULT');
    expect(LEVEL_0_PALETTE.mode).toBe('light');
  });

  it('resolves default Level 0 palette if equippedTheme is null or empty', () => {
    const defaultTokens = resolveThemeTokens(null);
    expect(defaultTokens).toEqual(LEVEL_0_PALETTE);

    const emptyTokens = resolveThemeTokens({} as any);
    expect(emptyTokens).toEqual(LEVEL_0_PALETTE);
  });

  it('resolves Free Theme 1 (Ploty Tactile Bento Sage) accurately', () => {
    const resolvedDefault = resolveThemeTokens({ code: 'THEME_DEFAULT' });
    expect(resolvedDefault).toEqual(THEME_TACTILE_BENTO);
    expect(resolvedDefault.canvas).toBe('#C5D4CA');
    expect(resolvedDefault.card).toBe('#FFFFFF');
    expect(resolvedDefault.primaryColor).toBe('#7477FF');

    const resolvedBento = resolveThemeTokens({ code: 'THEME_TACTILE_BENTO' });
    expect(resolvedBento).toEqual(THEME_TACTILE_BENTO);
  });

  it('resolves Free Theme 2 (Ploty Indigo Core Obsidian Deep) with immediate visual contrast', () => {
    const resolvedPloty = resolveThemeTokens({ code: 'THEME_DEFAULT_PLOTY' });
    expect(resolvedPloty).toEqual(THEME_INDIGO_OBSIDIAN);
    expect(resolvedPloty.canvas).toBe('#0F172A');
    expect(resolvedPloty.card).toBe('#1E293B');
    expect(resolvedPloty.primaryColor).toBe('#6366F1');
    expect(resolvedPloty.textColor).toBe('#F8FAFC');

    const resolvedIndigo = resolveThemeTokens({ code: 'THEME_INDIGO_CORE' });
    expect(resolvedIndigo).toEqual(THEME_INDIGO_OBSIDIAN);

    const resolvedClassicDark = resolveThemeTokens({ code: 'THEME_CLASSIC_DARK' });
    expect(resolvedClassicDark).toEqual(THEME_INDIGO_OBSIDIAN);
  });

  it('resolves Cyberpunk Neon Overdrive theme accurately', () => {
    const resolved = resolveThemeTokens({ code: 'THEME_CYBERPUNK_NEON' });
    expect(resolved).toEqual(THEME_CYBERPUNK_NEON);
    expect(resolved.primaryColor).toBe('#00F0FF');
    expect(resolved.accentColor).toBe('#FF007F');
    expect(resolved.canvas).toBe('#090A10');
    expect(resolved.glowEffect).toBe(true);
  });

  it('resolves Solar Flare Executive theme accurately', () => {
    const resolved = resolveThemeTokens({ code: 'THEME_SOLAR_GOLD' });
    expect(resolved).toEqual(THEME_SOLAR_GOLD);
    expect(resolved.primaryColor).toBe('#F59E0B');
    expect(resolved.accentColor).toBe('#EF4444');
    expect(resolved.canvas).toBe('#181512');
  });

  it('resolves Emerald Matrix Hacker theme accurately without colliding with Royal Emerald aliases', () => {
    const resolved = resolveThemeTokens({ code: 'THEME_EMERALD_MATRIX' });
    expect(resolved).toEqual(THEME_EMERALD_MATRIX);
    expect(resolved.primaryColor).toBe('#10B981');
    expect(resolved.accentColor).toBe('#34D399');
    expect(resolved.canvas).toBe('#06140E');

    expect(resolveThemeTokens({ code: 'emerald_matrix' })).toEqual(THEME_EMERALD_MATRIX);
    expect(resolveThemeTokens({ code: 'THEME_MATRIX' })).toEqual(THEME_EMERALD_MATRIX);
    expect(resolveThemeTokens({ code: 'matrix' })).toEqual(THEME_EMERALD_MATRIX);
  });

  it('resolves Crimson Ruby Executive theme and all normalized aliases accurately', () => {
    const aliases = [
      'THEME_CRIMSON_RUBY',
      'theme_crimson_ruby',
      'crimson_ruby',
      'CRIMSON_RUBY',
      'crimson-ruby',
      'ruby',
      'RUBY',
      'THEME_RUBY',
      'crimson ruby executive',
      'Crimson Ruby Executive',
    ];

    for (const alias of aliases) {
      const resolved = resolveThemeTokens({ code: alias });
      expect(resolved, `alias=${alias}`).toEqual(THEME_CRIMSON_RUBY);
      expect(resolveThemeTokens(alias), `string alias=${alias}`).toEqual(THEME_CRIMSON_RUBY);
    }

    expect(THEME_CRIMSON_RUBY.themeCode).toBe('THEME_CRIMSON_RUBY');
    expect(THEME_CRIMSON_RUBY.name).toBe('Crimson Ruby Executive');
    expect(THEME_CRIMSON_RUBY.mode).toBe('dark');
    expect(THEME_CRIMSON_RUBY.canvas).toBe('#0D0608');
    expect(THEME_CRIMSON_RUBY.card).toBe('#180B0F');
    expect(THEME_CRIMSON_RUBY.primaryColor).toBe('#E11D48');
    expect(THEME_CRIMSON_RUBY.accentColor).toBe('#F59E0B');
    expect(THEME_CRIMSON_RUBY.goldColor).toBe('#FBBF24');
    expect(THEME_CRIMSON_RUBY.textColor).toBe('#FFF1F2');
    expect(THEME_CRIMSON_RUBY.rgbCanvas).toBe('13 6 8');
    expect(THEME_CRIMSON_RUBY.rgbCard).toBe('24 11 15');
    expect(THEME_CRIMSON_RUBY.rgbElevated).toBe('38 17 23');
    expect(THEME_CRIMSON_RUBY.rgbPrimary).toBe('225 29 72');
    expect(THEME_CRIMSON_RUBY.rgbAccent).toBe('245 158 11');
    expect(THEME_CRIMSON_RUBY.rgbGold).toBe('251 191 36');
    expect(THEME_CRIMSON_RUBY.rgbTextPrimary).toBe('255 241 242');
    expect(THEME_CRIMSON_RUBY.rgbTextSecondary).toBe('226 180 188');
    expect(THEME_CRIMSON_RUBY.rgbTextMuted).toBe('168 121 130');
    expect(THEME_CRIMSON_RUBY.rgbTextInverse).toBe('255 255 255');
    expect(THEME_CRIMSON_RUBY.rgbBorder).toBe('63 26 36');
  });

  it('resolves Royal Emerald & Amber theme and all normalized aliases without colliding with Emerald Matrix', () => {
    const aliases = [
      'THEME_ROYAL_EMERALD',
      'theme_royal_emerald',
      'royal_emerald',
      'ROYAL_EMERALD',
      'royal-emerald',
      'emerald_amber',
      'EMERALD_AMBER',
      'emerald-amber',
      'THEME_EMERALD_AMBER',
      'royal emerald & amber',
      'Royal Emerald & Amber',
      'royal emerald&amber',
    ];

    for (const alias of aliases) {
      const resolved = resolveThemeTokens({ code: alias });
      expect(resolved, `alias=${alias}`).toEqual(THEME_ROYAL_EMERALD);
      expect(resolved.themeCode, `must not collide with EMERALD_MATRIX (${alias})`).not.toBe(
        'THEME_EMERALD_MATRIX',
      );
      expect(resolveThemeTokens(alias), `string alias=${alias}`).toEqual(THEME_ROYAL_EMERALD);
    }

    expect(THEME_ROYAL_EMERALD.themeCode).toBe('THEME_ROYAL_EMERALD');
    expect(THEME_ROYAL_EMERALD.name).toBe('Royal Emerald & Amber');
    expect(THEME_ROYAL_EMERALD.mode).toBe('dark');
    expect(THEME_ROYAL_EMERALD.canvas).toBe('#050D0B');
    expect(THEME_ROYAL_EMERALD.card).toBe('#0B1915');
    expect(THEME_ROYAL_EMERALD.primaryColor).toBe('#10B981');
    expect(THEME_ROYAL_EMERALD.accentColor).toBe('#F59E0B');
    expect(THEME_ROYAL_EMERALD.goldColor).toBe('#FBBF24');
    expect(THEME_ROYAL_EMERALD.textColor).toBe('#ECFDF5');
    expect(THEME_ROYAL_EMERALD.rgbCanvas).toBe('5 13 11');
    expect(THEME_ROYAL_EMERALD.rgbCard).toBe('11 25 21');
    expect(THEME_ROYAL_EMERALD.rgbElevated).toBe('18 41 34');
    expect(THEME_ROYAL_EMERALD.rgbPrimary).toBe('16 185 129');
    expect(THEME_ROYAL_EMERALD.rgbAccent).toBe('245 158 11');
    expect(THEME_ROYAL_EMERALD.rgbGold).toBe('251 191 36');
    expect(THEME_ROYAL_EMERALD.rgbTextPrimary).toBe('236 253 245');
    expect(THEME_ROYAL_EMERALD.rgbTextSecondary).toBe('167 215 197');
    expect(THEME_ROYAL_EMERALD.rgbTextMuted).toBe('107 158 140');
    expect(THEME_ROYAL_EMERALD.rgbTextInverse).toBe('5 46 22');
    expect(THEME_ROYAL_EMERALD.rgbBorder).toBe('26 61 50');
  });

  it('resolves Amethyst Aura Executive theme and all normalized aliases accurately', () => {
    const aliases = [
      'THEME_AMETHYST_AURA',
      'theme_amethyst_aura',
      'amethyst_aura',
      'AMETHYST_AURA',
      'amethyst-aura',
      'amethyst',
      'AMETHYST',
      'THEME_AMETHYST',
      'amethyst aura executive',
      'Amethyst Aura Executive',
    ];

    for (const alias of aliases) {
      const resolved = resolveThemeTokens({ code: alias });
      expect(resolved, `alias=${alias}`).toEqual(THEME_AMETHYST_AURA);
      expect(resolveThemeTokens(alias), `string alias=${alias}`).toEqual(THEME_AMETHYST_AURA);
    }

    expect(THEME_AMETHYST_AURA.themeCode).toBe('THEME_AMETHYST_AURA');
    expect(THEME_AMETHYST_AURA.name).toBe('Amethyst Aura Executive');
    expect(THEME_AMETHYST_AURA.mode).toBe('dark');
    expect(THEME_AMETHYST_AURA.canvas).toBe('#0A0612');
    expect(THEME_AMETHYST_AURA.card).toBe('#130C21');
    expect(THEME_AMETHYST_AURA.primaryColor).toBe('#A855F7');
    expect(THEME_AMETHYST_AURA.accentColor).toBe('#2DD4BF');
    expect(THEME_AMETHYST_AURA.goldColor).toBe('#FBBF24');
    expect(THEME_AMETHYST_AURA.textColor).toBe('#F5F3FF');
    expect(THEME_AMETHYST_AURA.rgbCanvas).toBe('10 6 18');
    expect(THEME_AMETHYST_AURA.rgbCard).toBe('19 12 33');
    expect(THEME_AMETHYST_AURA.rgbElevated).toBe('30 19 51');
    expect(THEME_AMETHYST_AURA.rgbPrimary).toBe('168 85 247');
    expect(THEME_AMETHYST_AURA.rgbAccent).toBe('45 212 191');
    expect(THEME_AMETHYST_AURA.rgbGold).toBe('251 191 36');
    expect(THEME_AMETHYST_AURA.rgbTextPrimary).toBe('245 243 255');
    expect(THEME_AMETHYST_AURA.rgbTextSecondary).toBe('196 181 253');
    expect(THEME_AMETHYST_AURA.rgbTextMuted).toBe('139 122 168');
    expect(THEME_AMETHYST_AURA.rgbTextInverse).toBe('10 6 18');
    expect(THEME_AMETHYST_AURA.rgbBorder).toBe('46 29 77');
  });

  it('resolves custom theme tokens when user equips a custom shop theme', () => {
    const customTheme = {
      code: 'THEME_CUSTOM_SYNTH',
      metadata: {
        primaryColor: '#AA00FF',
        backgroundColor: '#0A0015',
        accentColor: '#FF0055',
        glowEffect: true,
      },
    };

    const resolved = resolveThemeTokens(customTheme);
    expect(resolved.primaryColor).toBe('#AA00FF');
    expect(resolved.backgroundColor).toBe('#0A0015');
    expect(resolved.accentColor).toBe('#FF0055');
    expect(resolved.glowEffect).toBe(true);
    expect(resolved.mode).toBe('dark');
    expect(resolved.rgbCanvas).toBe('10 0 21');
    expect(resolved.rgbPrimary).toBe('170 0 255');
  });

  it('provides valid RGB channel strings ("r g b") for all 11 semantic channels across all 8 themes', () => {
    expect(ALL_EIGHT_THEMES).toHaveLength(8);

    const rgbFields: (keyof ThemeTokens)[] = [
      'rgbCanvas',
      'rgbCard',
      'rgbElevated',
      'rgbTextPrimary',
      'rgbTextSecondary',
      'rgbTextMuted',
      'rgbTextInverse',
      'rgbBorder',
      'rgbPrimary',
      'rgbAccent',
      'rgbGold',
    ];

    for (const theme of ALL_EIGHT_THEMES) {
      for (const field of rgbFields) {
        const value = theme[field] as string;
        expect(value, `${theme.themeCode}.${field}`).toMatch(RGB_CHANNEL_REGEX);
        const channels = value.split(' ').map(Number);
        for (const c of channels) {
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThanOrEqual(255);
        }
      }
    }
  });

  it('enforces WCAG AA luminance and contrast across the light theme and all 7 dark themes', () => {
    // Light theme: dark primary text (low luminance) on light card & elevated surfaces
    expect(THEME_TACTILE_BENTO.mode).toBe('light');
    expect(computeRgbRelativeLuminance(THEME_TACTILE_BENTO.rgbTextPrimary)).toBeLessThan(0.1);
    expect(computeRgbRelativeLuminance(THEME_TACTILE_BENTO.rgbCard)).toBeGreaterThan(0.8);
    expect(
      computeContrastRatio(THEME_TACTILE_BENTO.rgbTextPrimary, THEME_TACTILE_BENTO.rgbCard),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      computeContrastRatio(THEME_TACTILE_BENTO.rgbTextSecondary, THEME_TACTILE_BENTO.rgbCard),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      computeContrastRatio(THEME_TACTILE_BENTO.rgbTextPrimary, THEME_TACTILE_BENTO.rgbElevated),
    ).toBeGreaterThanOrEqual(4.5);

    // All 7 dark themes: light primary text (high luminance) on dark canvas, card & elevated surfaces
    const darkThemes = [
      THEME_INDIGO_OBSIDIAN,
      THEME_CYBERPUNK_NEON,
      THEME_SOLAR_GOLD,
      THEME_EMERALD_MATRIX,
      THEME_CRIMSON_RUBY,
      THEME_ROYAL_EMERALD,
      THEME_AMETHYST_AURA,
    ];
    expect(darkThemes).toHaveLength(7);

    for (const theme of darkThemes) {
      expect(theme.mode, theme.themeCode).toBe('dark');
      expect(
        computeRgbRelativeLuminance(theme.rgbTextPrimary),
        `${theme.themeCode} primary text luminance`,
      ).toBeGreaterThan(0.7);
      expect(
        computeRgbRelativeLuminance(theme.rgbCanvas),
        `${theme.themeCode} canvas luminance`,
      ).toBeLessThan(0.1);
      expect(
        computeRgbRelativeLuminance(theme.rgbCard),
        `${theme.themeCode} card luminance`,
      ).toBeLessThan(0.1);
      expect(
        computeContrastRatio(theme.rgbTextPrimary, theme.rgbCanvas),
        `${theme.themeCode} primary text vs canvas`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        computeContrastRatio(theme.rgbTextPrimary, theme.rgbCard),
        `${theme.themeCode} primary text vs card`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        computeContrastRatio(theme.rgbTextSecondary, theme.rgbCard),
        `${theme.themeCode} secondary text vs card`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        computeContrastRatio(theme.rgbTextMuted, theme.rgbCard),
        `${theme.themeCode} muted text vs card`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        computeContrastRatio(theme.rgbTextPrimary, theme.rgbElevated),
        `${theme.themeCode} primary text vs elevated`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        computeContrastRatio(theme.rgbTextInverse, theme.rgbPrimary),
        `${theme.themeCode} inverse text vs primary CTA`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('safely applies legacy hex variables, semantic --ploty-rgb-* channels, and data-theme-mode to document root', () => {
    expect(() => applyThemeToDocument(LEVEL_0_PALETTE)).not.toThrow();
    expect(document.documentElement.style.getPropertyValue('--ploty-white')).toBe('#FFFFFF');
    expect(document.documentElement.style.getPropertyValue('--ploty-sage')).toBe('#C5D4CA');
    expect(document.documentElement.style.getPropertyValue('--ploty-primary')).toBe('#7477FF');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-canvas')).toBe(
      '197 212 202',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-card')).toBe(
      '255 255 255',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-primary')).toBe(
      '15 23 42',
    );
    expect(document.documentElement.getAttribute('data-theme-mode')).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');

    // Test switching to Indigo Deep
    expect(() => applyThemeToDocument(THEME_INDIGO_OBSIDIAN)).not.toThrow();
    expect(document.documentElement.style.getPropertyValue('--ploty-canvas')).toBe('#0F172A');
    expect(document.documentElement.style.getPropertyValue('--ploty-card')).toBe('#1E293B');
    expect(document.documentElement.style.getPropertyValue('--ploty-primary')).toBe('#6366F1');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-canvas')).toBe(
      '15 23 42',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-card')).toBe(
      '30 41 59',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-elevated')).toBe(
      '40 53 72',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-primary')).toBe(
      '248 250 252',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-secondary')).toBe(
      '203 213 225',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-muted')).toBe(
      '148 163 184',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-inverse')).toBe(
      '15 23 42',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-border')).toBe(
      '51 65 85',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-primary')).toBe(
      '129 140 248',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-accent')).toBe(
      '244 63 94',
    );
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-gold')).toBe(
      '245 158 11',
    );
    expect(document.documentElement.getAttribute('data-theme-mode')).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');

    // Test switching to Crimson Ruby Executive
    expect(() => applyThemeToDocument(THEME_CRIMSON_RUBY)).not.toThrow();
    expect(document.documentElement.style.getPropertyValue('--ploty-canvas')).toBe('#0D0608');
    expect(document.documentElement.style.getPropertyValue('--ploty-primary')).toBe('#E11D48');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-canvas')).toBe('13 6 8');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-card')).toBe('24 11 15');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-elevated')).toBe('38 17 23');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-primary')).toBe('225 29 72');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-accent')).toBe('245 158 11');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-gold')).toBe('251 191 36');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-inverse')).toBe(
      '255 255 255',
    );
    expect(document.documentElement.getAttribute('data-theme-mode')).toBe('dark');

    // Test switching to Royal Emerald & Amber
    expect(() => applyThemeToDocument(THEME_ROYAL_EMERALD)).not.toThrow();
    expect(document.documentElement.style.getPropertyValue('--ploty-canvas')).toBe('#050D0B');
    expect(document.documentElement.style.getPropertyValue('--ploty-primary')).toBe('#10B981');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-canvas')).toBe('5 13 11');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-card')).toBe('11 25 21');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-elevated')).toBe('18 41 34');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-primary')).toBe('16 185 129');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-accent')).toBe('245 158 11');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-gold')).toBe('251 191 36');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-inverse')).toBe(
      '5 46 22',
    );
    expect(document.documentElement.getAttribute('data-theme-mode')).toBe('dark');

    // Test switching to Amethyst Aura Executive
    expect(() => applyThemeToDocument(THEME_AMETHYST_AURA)).not.toThrow();
    expect(document.documentElement.style.getPropertyValue('--ploty-canvas')).toBe('#0A0612');
    expect(document.documentElement.style.getPropertyValue('--ploty-primary')).toBe('#A855F7');
    expect(document.documentElement.style.getPropertyValue('--ploty-accent')).toBe('#2DD4BF');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-canvas')).toBe('10 6 18');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-card')).toBe('19 12 33');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-elevated')).toBe('30 19 51');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-primary')).toBe('168 85 247');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-accent')).toBe('45 212 191');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-gold')).toBe('251 191 36');
    expect(document.documentElement.style.getPropertyValue('--ploty-rgb-text-inverse')).toBe(
      '10 6 18',
    );
    expect(document.documentElement.getAttribute('data-theme-mode')).toBe('dark');
  });
});
