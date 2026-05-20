/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        hand: ['Caveat', 'cursive'],
        sans: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        // ── Notebook palette ──────────────────────────────────────
        paper: {
          cream: '#F5EFE0',
          deep:  '#EBE3D0',
        },
        ink: {
          DEFAULT:   '#1A2438',
          secondary: '#4A5568',
          light:     '#8B96A8',
        },
        pen: {
          red: '#B91C1C',
        },
        highlighter: '#F4D03F',
        cover: {
          DEFAULT: '#1B2845',
          ink:     '#F5EFE0',
        },
        coffee: '#8B7355',
        // ── Keep for any unconverted references ───────────────────
        highlight: '#f59e0b',
        sage: {
          DEFAULT: '#9CAF88',
          300: '#bdd0b0',
          400: '#9CAF88',
          500: '#7a9265',
          600: '#60744f',
          900: '#1e2b18',
          950: '#141d10',
        },
      },
    },
  },
  plugins: [],
}
