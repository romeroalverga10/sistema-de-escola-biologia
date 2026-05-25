/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  safelist: [
    'bg-green-100', 'bg-red-100', 'bg-yellow-100', 'bg-blue-100', 'bg-gray-100',
    'text-green-800', 'text-red-800', 'text-yellow-800', 'text-blue-800',
    'border-green-300', 'border-red-300', 'border-yellow-300',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
    },
  },
  plugins: [],
};
