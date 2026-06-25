
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#F6E9D9",
          primary: "#434329",
          secondary: "#8B3A3A",
        },
      },
    },
  },
  plugins: [],
};
