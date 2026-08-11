/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1C201E',
        paper: '#F5F6F3',
        surface: '#FFFFFF',
        line: '#DFE3DE',
        muted: '#6B716C',
        teal: { DEFAULT: '#3F6259', soft: '#E7EEEB', dark: '#2B453E' },
        amber: { DEFAULT: '#B4813F', soft: '#F5EBDC' },
        clay: { DEFAULT: '#9C5245', soft: '#F3E6E2' },
        indigo: { DEFAULT: '#4A5578', soft: '#E9EAF1' },
        sage: { DEFAULT: '#5C7A5C', soft: '#E6EDE6' },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(28,32,30,0.04), 0 1px 12px rgba(28,32,30,0.05)',
      },
      borderRadius: {
        md2: '10px',
      },
    },
  },
  plugins: [],
};
