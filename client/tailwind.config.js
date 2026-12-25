import typography from '@tailwindcss/typography';
import colors from 'tailwindcss/colors';

/**
 * Brand colours come from Site Settings (admin) as CSS variables holding "r g b"
 * triplets, so Tailwind opacity modifiers like bg-primary/10 keep working.
 */
const withVar = (name) => `rgb(var(${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
      screens: { '2xl': '1280px' },
    },
    extend: {
      colors: {
        primary: withVar('--color-primary'),
        secondary: withVar('--color-secondary'),
        accent: withVar('--color-accent'),
        // Warm, editorial neutrals instead of cold greys
        neutral: colors.stone,
        ink: {
          DEFAULT: '#0e1424',
          soft: '#1a2236',
        },
        cream: '#faf7f2',
        // Dark public theme: warm black and cream, plus the two colours of the shop's neon board
        coal: {
          DEFAULT: '#0c0b09',
          soft: '#14120f',
          card: '#1b1815',
        },
        paper: '#f6f1e6',
        neon: {
          yellow: '#fbbf24',
          pink: '#ff4d6d',
        },
        gold: {
          50: '#fbf7ef',
          100: '#f4ead5',
          200: '#e8d4ab',
          300: '#d9b97a',
          400: '#c9a15a',
          500: '#b38945',
          600: '#956f37',
          700: '#74552c',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        hindi: ['var(--font-hindi)', 'Noto Sans Devanagari', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(14,20,36,.04), 0 8px 24px -8px rgba(14,20,36,.08)',
        lift: '0 2px 4px rgba(14,20,36,.04), 0 24px 48px -16px rgba(14,20,36,.18)',
        glow: '0 10px 40px -10px rgb(var(--color-primary) / .55)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'fade-up': {
          from: { opacity: 0, transform: 'translateY(16px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'ken-burns': { from: { transform: 'scale(1)' }, to: { transform: 'scale(1.08)' } },
        'line-up': { from: { transform: 'translateY(110%)' }, to: { transform: 'translateY(0)' } },
        progress: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
      },
      animation: {
        'fade-in': 'fade-in .5s ease-out both',
        'fade-up': 'fade-up .7s cubic-bezier(.16,1,.3,1) both',
        marquee: 'marquee 40s linear infinite',
        'ken-burns': 'ken-burns 12s ease-out both',
        'line-up': 'line-up .9s cubic-bezier(.16,1,.3,1) both',
        progress: 'progress 6s linear both',
      },
    },
  },
  plugins: [typography],
};
