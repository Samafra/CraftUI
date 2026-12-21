// The prefix and omission of Preflight prevent global utility collisions.
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  prefix: "cu-",
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        primary: "var(--craft-color-primary)",
        "primary-hover": "var(--craft-color-primary-hover)",
        ink: "var(--craft-color-ink)",
        muted: "var(--craft-color-muted)",
        line: "var(--craft-color-line)",
        surface: "var(--craft-color-surface)",
        soft: "var(--craft-color-soft)",
        danger: "var(--craft-color-danger)",
        focus: "var(--craft-color-focus)",
      },
      borderRadius: { control: "var(--craft-radius-control)" },
    },
  },
};
