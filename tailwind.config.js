/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#EFEBE1',
        card: '#FBFAF5',
        ink: '#20241F',
        inkfaint: '#5C6259',
        forest: {
          DEFAULT: '#3B6E52',
          dark: '#2C5540',
          light: '#E4EEE7',
        },
        ochre: {
          DEFAULT: '#B8802E',
          dark: '#93672A',
          light: '#F5E8D2',
        },
        indigo: {
          DEFAULT: '#2B3A55',
          dark: '#1D2740',
          light: '#E3E7EE',
        },
        rose: {
          DEFAULT: '#A6423A',
          dark: '#83352E',
          light: '#F3E1DF',
        },
        line: '#DAD4C4',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        card: '10px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(32,36,31,0.06), 0 1px 0 rgba(32,36,31,0.04)',
        pop: '0 12px 32px rgba(32,36,31,0.18)',
      },
    },
  },
  plugins: [],
}
