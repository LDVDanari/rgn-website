import type { Config } from 'tailwindcss';

// Rancor Gaming Network — "armor & visor" design tokens
//   visor   : dark tinted glass for content areas (starfield shows through)
//   armor   : clone-armor white plates (nav, hero, page headers, footer)
//   accent  : Republic red (brand, primary actions)
//   stencil : warning yellow (times, countdowns, ops)
//   term    : holo cyan (live things only: ticker, terminal, live dots)
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#10151b', // visor glass
        panel: '#161d26',
        panel2: '#1d2631',
        line: '#2b3643',
        muted: '#8f9bab',
        armor: '#e7ebef',
        armor2: '#cfd6de',
        seam: '#a3adb8',
        ink: '#151a20',
        stencil: '#e3b23c',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        term: 'rgb(95 212 255 / <alpha-value>)',
      },
      fontFamily: {
        stencil: ['"Saira Stencil One"', '"Saira Condensed"', 'sans-serif'],
        display: ['"Saira Condensed"', 'system-ui', 'sans-serif'],
        body: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
