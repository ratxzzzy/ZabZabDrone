/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark theme palette for AcousticDroneGuard
        background: {
          DEFAULT: '#0b0f14',
          soft: '#111827',
          panel: '#0f172a',
          card: '#1e293b',
        },
        accent: {
          DEFAULT: '#22d3ee', // cyan-400
          glow: '#06b6d4',
        },
        danger: {
          DEFAULT: '#ef4444',
          glow: '#f87171',
        },
        success: '#10b981',
        warning: '#f59e0b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'glow-accent': '0 0 20px rgba(34, 211, 238, 0.35)',
        'glow-danger': '0 0 25px rgba(239, 68, 68, 0.55)',
      },
      animation: {
        'pulse-ring': 'pulseRing 1.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.8)', opacity: '0.9' },
          '80%, 100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
