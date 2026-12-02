/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Semantic WCAG AA Theme Utilities (alpha-value supported)
        'theme-canvas': 'rgb(var(--ploty-rgb-canvas) / <alpha-value>)',
        'theme-card': 'rgb(var(--ploty-rgb-card) / <alpha-value>)',
        'theme-elevated': 'rgb(var(--ploty-rgb-elevated) / <alpha-value>)',
        'theme-text': 'rgb(var(--ploty-rgb-text-primary) / <alpha-value>)',
        'theme-text-secondary': 'rgb(var(--ploty-rgb-text-secondary) / <alpha-value>)',
        'theme-text-muted': 'rgb(var(--ploty-rgb-text-muted) / <alpha-value>)',
        'theme-text-inverse': 'rgb(var(--ploty-rgb-text-inverse) / <alpha-value>)',
        'theme-border': 'rgb(var(--ploty-rgb-border) / <alpha-value>)',
        'theme-primary': 'rgb(var(--ploty-rgb-primary) / <alpha-value>)',
        'theme-accent': 'rgb(var(--ploty-rgb-accent) / <alpha-value>)',
        'theme-gold': 'rgb(var(--ploty-rgb-gold) / <alpha-value>)',
        ploty: {
          white: 'var(--ploty-white, #FFFFFF)',
          charcoal: 'rgb(var(--ploty-rgb-text-primary) / <alpha-value>)',
          periwinkle: 'rgb(var(--ploty-rgb-primary) / <alpha-value>)',
          coral: 'rgb(var(--ploty-rgb-accent) / <alpha-value>)',
          gold: 'rgb(var(--ploty-rgb-gold) / <alpha-value>)',
          sage: 'rgb(var(--ploty-rgb-canvas) / <alpha-value>)',
          canvas: 'rgb(var(--ploty-rgb-canvas) / <alpha-value>)',
          card: 'rgb(var(--ploty-rgb-card) / <alpha-value>)',
          dark: 'var(--ploty-dark, #312F30)',
          primary: 'rgb(var(--ploty-rgb-primary) / <alpha-value>)',
          accent: 'rgb(var(--ploty-rgb-accent) / <alpha-value>)',
        },
      },
      borderRadius: {
        '2xl': '18px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'tactile-sm': 'var(--ploty-shadow-sm, 0 2px 0 0 rgb(var(--ploty-rgb-border) / 0.85))',
        'tactile': 'var(--ploty-shadow, 0 4px 0 0 #312F30)',
        'tactile-lg': 'var(--ploty-shadow-lg, 0 6px 0 0 #312F30)',
        'bento': '0 8px 30px rgba(49, 47, 48, 0.08)',
        'neon': '0 0 20px rgba(0, 240, 255, 0.45)',
        'gold-glow': '0 0 20px rgba(245, 158, 11, 0.4)',
        'matrix-glow': '0 0 18px rgba(16, 185, 129, 0.5)',
      },
      borderWidth: {
        '3': '3px',
      },
    },
  },
  plugins: [],
};
