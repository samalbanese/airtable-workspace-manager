/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#090e15',
        surface: '#111822',
        surfaceLight: '#1b2634',
        border: '#2b394a',
        accent: '#c3f65a',
        accentHover: '#d5ff82',
        success: '#39dfc1',
        warning: '#ffb656',
        error: '#ff7c81',
        textPrimary: '#f0f5fc',
        textSecondary: '#b5c2d4',
        textMuted: '#90a1b7',
        nodeMatch: '#6366f1',
        nodeOther: '#64748b',
        edgeConfirmed: '#39dfc1',
        edgeSuspected: '#ffb656',
      },
    },
  },
  plugins: [],
};
