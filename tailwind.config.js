/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#e4f3ec',
          100: '#c6e8da',
          500: '#0c9a6f',
          600: '#0a7f5d',
          700: '#07664b',
        },
        denim: {
          500: '#1e88e5',
          600: '#1664af',
        },
      },
      boxShadow: {
        card: '0 10px 40px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
}
