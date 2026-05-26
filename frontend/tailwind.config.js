/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:               '#0F0F13',
        surface:          '#1A1A24',
        'surface-hi':     '#22223A',
        accent:           '#7C6AF7',
        'accent-dim':     'rgba(124,106,247,0.12)',
        'accent-pink':    '#F76A8C',
        'text-primary':   '#F0EFF8',
        'text-secondary': '#8B8AA0',
        border:           '#2E2E45',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        btn:  '8px',
        inp:  '6px',
      },
      boxShadow: {
        'card-hover': '0 8px 32px rgba(0,0,0,0.5)',
        'glow':       '0 0 40px rgba(124,106,247,0.25)',
        'glow-sm':    '0 0 16px rgba(124,106,247,0.2)',
      },
      keyframes: {
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        toastIn: {
          '0%':   { opacity: '0', transform: 'translateX(40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        drawerIn: {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        dot: {
          '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: '0.4' },
          '40%':           { transform: 'scale(1)',   opacity: '1' },
        },
        pulse2: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.4' },
        },
      },
      animation: {
        'slide-up':  'slideUp 0.3s ease forwards',
        shimmer:     'shimmer 1.4s infinite linear',
        'toast-in':  'toastIn 0.25s ease forwards',
        'fade-in':   'fadeIn 0.4s ease forwards',
        'drawer-in': 'drawerIn 0.3s ease forwards',
        'dot':       'dot 1.4s ease-in-out infinite',
        'pulse2':    'pulse2 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
