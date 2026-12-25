/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          700: '#1e3a8a',
          800: '#16255c',
          900: '#101a40',
          950: '#0a0f26',
        },
      },
    },
  },
  plugins: [],
};
