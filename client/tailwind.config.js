/** @type {import('tailwindcss').Config} */
module.exports = {
  // BAGIAN INI SANGAT PENTING
  // Ini memberi tahu Tailwind: "Cari kode styling di dalam folder src"
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};