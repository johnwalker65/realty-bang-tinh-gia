/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Màu thương hiệu của dự án đang chọn (biến đặt ở khung ngoài cùng của App)
        brand: Object.fromEntries(
          [50, 100, 200, 600, 700, 900].map((n) => [n, `rgb(var(--brand-${n}) / <alpha-value>)`])
        ),
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
