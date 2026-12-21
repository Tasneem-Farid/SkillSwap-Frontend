
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        tajawal: ['Tajawal', 'sans-serif'],
      },
      colors: {
        brandDark: '#172B4D',
        brandPrimary: '#2563EB',
        brandBg: '#F3F6FA',
        brandMuted: '#64748B',
        brandSuccess: '#16A34A',
        brandError: '#DC2626',
      }
    },
  },
  plugins: [],
}
