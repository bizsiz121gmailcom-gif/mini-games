/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#050505',
          panel: '#111111',
          primary: '#00f0ff',
          secondary: '#ff003c',
          purple: '#7000ff',
        }
      },
      fontFamily: {
        cyber: ['Inter', 'sans-serif'], // In a real project we could add a Google Font here
      }
    },
  },
  plugins: [],
}
