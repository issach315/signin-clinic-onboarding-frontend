/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#16345F",
        blue: "#2E74B5",
        teal: "#1F9E8E",
        green: "#3FA34D",
        amber: "#E8A317",
        purple: "#6B4C9A",
        red: "#D14343",
        ink: "#0f1e33",
        "ink-2": "#5a6474",
        "ink-3": "#8b94a3",
        surface: "#ffffff",
        "surface-1": "#f5f7fa",
        page: "#eef1f6",
        border: "#dde3ec",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        card: "14px",
      },
      boxShadow: {
        dropdown: "0 8px 24px rgba(15,30,51,.13)",
      },
    },
  },
  plugins: [],
};
