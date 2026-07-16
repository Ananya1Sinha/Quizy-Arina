/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0B0F19',
          card: 'rgba(21, 28, 44, 0.6)',
          cardSolid: '#151C2C',
          border: 'rgba(255, 255, 255, 0.08)',
          glow: '#7C3AED'
        },
        accent: {
          purple: '#9333EA',
          blue: '#2563EB',
          pink: '#DB2777',
          emerald: '#10B981',
          rose: '#F43F5E'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
