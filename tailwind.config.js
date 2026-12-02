/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        "surface-2": token("surface-2"),
        label: token("label"),
        "label-2": token("label-2"),
        accent: token("accent"),
        "accent-fill": token("accent-fill"),
        success: token("success"),
        danger: token("danger"),
        warning: token("warning"),
      },
      fontSize: {
        // Escala en rem para respetar el tamaño de letra del navegador
        caption: ["0.75rem", { lineHeight: "1rem" }],        // 12 px
        footnote: ["0.8125rem", { lineHeight: "1.25rem" }],  // 13 px
        body: ["0.9375rem", { lineHeight: "1.5rem" }],       // 15 px
        headline: ["1rem", { lineHeight: "1.375rem", fontWeight: "600" }], // 16 px
        title: ["1.5rem", { lineHeight: "2rem", fontWeight: "600" }],      // 24 px
      },
    },
  },
  plugins: [],
};
