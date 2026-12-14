/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx,html}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--background)",
        surface: "var(--surface)",
        elevated: "var(--elevated)",
        ink: "var(--ink)",
        secondary: "var(--secondary)",
        muted: "var(--muted)",
        line: "var(--line)",
        control: "var(--control-line)",
        accent: "var(--accent)",
        mint: "var(--mint)",
        "on-accent": "var(--on-accent)",
        "accent-tint": "color-mix(in srgb, var(--accent), transparent 88%)",
        danger: "var(--danger)",
        success: "var(--success)",
        warning: "var(--warning)",
        info: "var(--info)",
        testing: "var(--testing)",
      },
    },
  },
  plugins: [],
};
