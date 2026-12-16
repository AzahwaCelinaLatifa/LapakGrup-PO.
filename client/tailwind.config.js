/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#18181B',
        cream: '#FAF7F0',
        turmeric: '#FACC15',
        mint: '#86EFAC',
        mintlive: '#4ADE80',
        butter: '#FEF9C3',
        pastelred: '#FECDD3',
        errorbg: '#FEE2E2',
        waprope: '#25D366',
      },
      fontFamily: {
        grotesk: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
