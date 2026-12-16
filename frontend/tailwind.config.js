/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: '#800020',
          dark: '#58081a',
          light: '#9b1b38',
          hover: '#6d081f',
        },
        flipkart: {
          blue: '#800020',
          darkBlue: '#58081a',
          yellow: '#ff9f00',
          orange: '#fb641b',
          green: '#388e3c',
          bg: '#f1f3f6',
        }
      }
    },
  },
  plugins: [],
}
