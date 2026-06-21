/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value>: a utility base
      // sai limpa (`rgb(var(--main))`) sem a maquinaria --tw-*-opacity — idêntico
      // ao bundle original. Modificadores (`bg-from/40`) ainda funcionam via parse
      // "loose" do Tailwind. Os tons *-hover apontam para `--xHover` (camelCase),
      // gerados pelo registerTheme (`--${key}Hover`).
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
        "accept-letter": "rgb(var(--accept-letter))",
        "accept-background": "rgb(var(--accept-background))",
        "accept-background-hover": "rgb(var(--accept-backgroundHover))",
        "reject-letter": "rgb(var(--reject-letter))",
        "reject-background": "rgb(var(--reject-background))",
        "reject-background-hover": "rgb(var(--reject-backgroundHover))",
      },
      backgroundImage: {
        // .bg-default — gradiente de 3 camadas. As duas primeiras honram o
        // bg-opacity (default .9); a terceira é fixa em .25. rgb(var(--to)/0) a 60%.
        default:
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, .9)), rgb(var(--to) / 0) 60%)," +
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, .9)), rgb(var(--to) / 0) 60%)," +
          "linear-gradient(to right, rgb(var(--from) / .25), rgb(var(--to) / 0) 60%)",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, #c8c8c8, hsla(0, 0%, 78%, 0) 75%)",
      },
      dropShadow: {
        light: "0.0625rem 0.0625rem 0.0625rem rgba(0, 0, 0, .3)",
      },
    },
  },
  plugins: [
    // scrollbar-hide utility (espelha as regras .scrollbar-hide do style.css)
    function ({ addUtilities }) {
      addUtilities({
        ".scrollbar-hide": {
          "-ms-overflow-style": "none",
          "scrollbar-width": "none",
        },
        ".scrollbar-hide::-webkit-scrollbar": {
          display: "none",
        },
      });
    },
  ],
};
