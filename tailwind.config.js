/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'credex-green': {
          50: '#f0f9f0',
          100: '#dcf2dc',
          200: '#bce5bc',
          300: '#8fd18f',
          400: '#5bb55b',
          500: '#2d5a27',
          600: '#234a1f',
          700: '#1d3d1a',
          800: '#1a3317',
          900: '#172b15',
        },
        'credex-gold': {
          50: '#fefdf8',
          100: '#fdf9e7',
          200: '#faf0c2',
          300: '#f5e088',
          400: '#edc84a',
          500: '#daa520',
          600: '#c4941c',
          700: '#a37818',
          800: '#865f19',
          900: '#714f19',
        }
      },
      fontFamily: {
        'serif': ['Georgia', 'Times New Roman', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'pulse': 'pulse 1.5s infinite',
        'bounce-once': 'bounce 0.5s ease-in-out 1',
        'heart-beat': 'heartBeat 1s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        heartBeat: {
          '0%': { transform: 'scale(1)' },
          '14%': { transform: 'scale(1.15)' },
          '28%': { transform: 'scale(1)' },
          '42%': { transform: 'scale(1.15)' },
          '70%': { transform: 'scale(1)' },
        }
      }
    },
  },
  plugins: [],
};
