/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Colores de marca EcoManagerPro
        primary: {
          DEFAULT: '#009985',
          50: '#E6F7F4',
          100: '#CCEFE9',
          200: '#99DFD3',
          300: '#66CFBD',
          400: '#33BFA7',
          500: '#009985',
          600: '#007A6A',
          700: '#005B50',
          800: '#003D35',
          900: '#001E1B',
        },
        dark: {
          DEFAULT: '#005357',
          50: '#E6F0F0',
          100: '#CCE0E1',
          200: '#99C1C3',
          300: '#66A2A5',
          400: '#338387',
          500: '#005357',
          600: '#004246',
          700: '#003234',
          800: '#002123',
          900: '#001111',
        },
        light: {
          DEFAULT: '#8CEA79',
          50: '#F5FDF3',
          100: '#EBFBE7',
          200: '#D7F7CF',
          300: '#C3F3B7',
          400: '#AFEF9F',
          500: '#8CEA79',
          600: '#70BB61',
          700: '#548C49',
          800: '#385E30',
          900: '#1C2F18',
        },
        accent: {
          DEFAULT: '#00DD7B',
          50: '#E6FBF3',
          100: '#CCF7E7',
          200: '#99EFCF',
          300: '#66E7B7',
          400: '#33DF9F',
          500: '#00DD7B',
          600: '#00B162',
          700: '#00854A',
          800: '#005831',
          900: '#002C19',
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
      },
      fontSize: {
        'hero': ['3.5rem', { lineHeight: '1.2', fontWeight: '800' }],
        'display': ['2.5rem', { lineHeight: '1.3', fontWeight: '700' }],
        'heading': ['1.5rem', { lineHeight: '1.4', fontWeight: '700' }],
      },
      spacing: {
        'section': '6rem',
      },
      boxShadow: {
        'brand-sm': '0 2px 8px rgba(0, 153, 133, 0.1)',
        'brand-md': '0 4px 16px rgba(0, 153, 133, 0.15)',
        'brand-lg': '0 8px 32px rgba(0, 153, 133, 0.2)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
