/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f7f7f6',
          100: '#eeeeec',
          200: '#d8d8d3',
          300: '#b5b5ad',
          400: '#8d8d83',
          500: '#6e6e64',
          600: '#55554d',
          700: '#42423c',
          800: '#2d2d29',
          900: '#1a1a17',
          950: '#0f0f0d',
        },
        sand: {
          50: '#faf7f2',
          100: '#f4ede1',
          200: '#e8d9bf',
          300: '#dac09a',
          400: '#caa274',
          500: '#bb8a55',
          600: '#a8744a',
          700: '#8c5d3f',
          800: '#724c39',
          900: '#5e4031',
        },
        navy: {
          50: '#f1f4f8',
          100: '#dfe6ee',
          200: '#b8c8d8',
          300: '#8aa3bd',
          400: '#5b7c9d',
          500: '#3d5f82',
          600: '#2f4b69',
          700: '#283d56',
          800: '#1f2f44',
          900: '#162232',
          950: '#0c1521',
        },
        emerald: {
          50: '#f0f7f3',
          100: '#dceee2',
          200: '#bbdcc7',
          300: '#8cc2a3',
          400: '#5ba37d',
          500: '#3e8862',
          600: '#2f6c4e',
          700: '#27563f',
          800: '#214534',
          900: '#1d3a2c',
        },
        gold: {
          50: '#fcf8ee',
          100: '#f7eecf',
          200: '#efdb9b',
          300: '#e6c062',
          400: '#dfa83c',
          500: '#cc8e26',
          600: '#a96f1d',
          700: '#86541b',
          800: '#6f441d',
          900: '#5e391d',
        }
      },
      backgroundImage: {
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.4'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'card': '0 1px 2px rgba(15, 15, 13, 0.04), 0 8px 24px rgba(15, 15, 13, 0.06)',
        'soft': '0 2px 6px rgba(15, 15, 13, 0.04), 0 18px 40px rgba(15, 15, 13, 0.08)',
        'glow': '0 30px 80px -20px rgba(15, 15, 13, 0.25)',
      },
      transitionTimingFunction: {
        'expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'fade-up': 'fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in': 'slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: 0, transform: 'translateX(-12px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: 0, transform: 'scale(0.96)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
