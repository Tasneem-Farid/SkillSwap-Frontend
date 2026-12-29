/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        tajawal: ['Tajawal', 'sans-serif'],
      },
      colors: {
        brandDark: '#4B3428',
        brandPrimary: '#795548',
        brandAccent: '#A67C62',
        brandBeige: '#C8AD91',
        brandLight: '#E6D5C3',
        brandBg: '#F7F1E9',
        brandMuted: '#8A7463',
        brandSuccess: '#2F7D57',
        brandError: '#B94A48',
      },
    },
  },
  plugins: [],
}
