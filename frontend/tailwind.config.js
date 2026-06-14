/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 琥珀色系主题
        amber: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        // 手账风格的柔和色调
        journal: {
          beige: '#f5f1e8',
          cream: '#faf8f3',
          brown: '#8b7355',
          darkBrown: '#5c4a3a',
          tape: 'rgba(255, 255, 255, 0.7)',
        }
      },
      fontFamily: {
        handwriting: ['Klee One', 'Comic Neue', 'cursive'],
        journal: ['Noto Serif SC', 'Georgia', 'serif'],
      },
      boxShadow: {
        'polaroid': '0 4px 6px rgba(0, 0, 0, 0.1), 0 10px 20px rgba(0, 0, 0, 0.1)',
        'tape': 'inset 0 0 10px rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'wiggle': 'wiggle 0.5s ease-in-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-1deg)' },
          '50%': { transform: 'rotate(1deg)' },
        }
      }
    },
  },
  plugins: [],
}
