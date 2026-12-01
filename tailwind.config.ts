import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0d12',
        panel: '#11161e',
        panel2: '#161d27',
        line: '#222c3a',
        muted: '#8b97a8',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        term: 'rgb(95 212 255 / <alpha-value>)', // holo-terminal cyan
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
