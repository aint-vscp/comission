import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Daneyah's Place Brand Colors
        emerald: {
          DEFAULT: '#0a3d2e',
          50: '#e6f2ef',
          100: '#b3d9cf',
          200: '#80c0af',
          300: '#4da78f',
          400: '#267a65',
          500: '#0a3d2e',
          600: '#083526',
          700: '#062d1f',
          800: '#042418',
          900: '#021c10',
        },
        gold: {
          DEFAULT: '#d4af37',
          50: '#faf6e8',
          100: '#f2e7bb',
          200: '#e9d78d',
          300: '#e1c85f',
          400: '#d9b848',
          500: '#d4af37',
          600: '#c9a02e',
          700: '#b88d24',
          800: '#a77a1b',
          900: '#8b6211',
        },
        cream: {
          DEFAULT: '#f9f7f2',
          50: '#fefdfb',
          100: '#fcfbf7',
          200: '#f9f7f2',
          300: '#f5f1e8',
          400: '#eee7d8',
          500: '#e5dac5',
          600: '#d4c9a8',
          700: '#bfb48b',
          800: '#a69c6f',
          900: '#867b52',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      boxShadow: {
        'elegant': '0 4px 20px -2px rgba(10, 61, 46, 0.15)',
        'card': '0 2px 10px -1px rgba(10, 61, 46, 0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212, 175, 55, 0.4)' },
          '50%': { boxShadow: '0 0 0 10px rgba(212, 175, 55, 0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
