/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      animation: {
        'move-it': 'move-it 60s ease alternate infinite 5s',
        'move-it-2': 'move-it-2 58s ease alternate infinite 5s',
        'move-it-3': 'move-it 70s ease alternate infinite 6s',
        'move-it-4': 'move-it-2 65s ease alternate infinite 5.5s',
      },
      keyframes: {
        'move-it': {
          '0%, 90%, 100%': {
            transform: 'translateY(2%)',
          },
          '45%': {
            transform: 'translateY(-50%)',
          },
        },
        'move-it-2': {
          '0%, 90%, 100%': {
            transform: 'translateY(-50%)',
          },
          '45%': {
            transform: 'translateY(5%)',
          },
        },
      },
    },
  },
  plugins: [],
}
