/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#08090D',
        nearblack: '#0D1018',
        graphite: '#171B25',
        gold: {
          DEFAULT: '#D6A84B',
          light: '#F0CF83',
          dark: '#9B7130',
        },
        electric: '#167BFF',
        ice: '#83C7FF',
        deepblue: '#103B86',
         red: '#F04452',
        crimson: '#8C1828',
        chalk: '#F5F6F8',
        silver: '#A8AFBA',
        muted: '#777F8D',
      },
      fontFamily: {
        display: ['Space Grotesk', 'Segoe UI', 'system-ui', 'sans-serif'],
        body: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Consolas', 'monospace'],
      },
      maxWidth: {
        shell: '1280px',
      },
      letterSpacing: {
        ultra: '0.24em',
      },
      animation: {
        'orb-spin': 'orb-spin 26s linear infinite',
        'orb-spin-reverse': 'orb-spin-reverse 34s linear infinite',
        'breathe': 'breathe 6s ease-in-out infinite',
        'pulse-line': 'pulse-line 3.2s ease-in-out infinite',
        'rise': 'rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      keyframes: {
        'orb-spin': { to: { transform: 'rotate(360deg)' } },
        'orb-spin-reverse': { to: { transform: 'rotate(-360deg)' } },
        breathe: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.95', transform: 'scale(1.04)' },
        },
        'pulse-line': {
          '0%, 100%': { opacity: '0.25' },
          '50%': { opacity: '0.75' },
        },
        rise: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
