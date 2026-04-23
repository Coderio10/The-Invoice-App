/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        spartan: ['"League Spartan"', 'sans-serif'],
      },
      colors: {
        purple: {
          DEFAULT: '#7C5DFA',
          hover: '#9277FF',
        },
        dark: {
          1: '#0C0E16',
          2: '#141625',
          3: '#1E2139',
          4: '#252945',
          5: '#373B53',
        },
        light: {
          1: '#F8F8FB',
          2: '#DFE3FA',
          3: '#888EB0',
          4: '#7E88C3',
        },
      },
    },
  },
  plugins: [],
};

