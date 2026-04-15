/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brown: {
          900: '#1a0a00',
          800: '#3E2723',
          700: '#4E342E',
          600: '#5D4037',
          500: '#6D4C41',
          400: '#795548',
          300: '#8D6E63',
          200: '#A1887F',
          100: '#D7CCC8',
          50:  '#EFEBE9',
        },
        gold: '#D4AF37',
        accent: '#FF8A65',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
