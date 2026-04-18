/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0052ff',
          hover: '#578bfa',
          link: '#0667d0',
          50: '#eff4ff',
          100: '#dce8ff',
          200: '#b9d0ff',
          500: '#578bfa',
          600: '#0052ff',
          700: '#0041cc',
        },
        surface: {
          DEFAULT: '#eef0f3',
          card: 'rgba(247,247,247,0.88)',
        },
        dark: {
          DEFAULT: '#0a0b0d',
          card: '#282b31',
        },
        muted: '#5b616e',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        pill: '56px',
        'full-pill': '100000px',
      },
      lineHeight: {
        tight: '1.00',
        snug: '1.11',
        card: '1.13',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.08)',
        modal: '0 20px 60px rgba(0,0,0,0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'spin-slow': 'spin 1.5s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
