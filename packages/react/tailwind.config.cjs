// The prefix and omission of Preflight prevent global utility collisions.
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  prefix: "cu-",
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        primary: "var(--craft-color-primary)",
        "primary-hover": "var(--craft-color-primary-hover)",
        "on-primary": "var(--craft-color-on-primary)",
        "on-danger": "var(--craft-color-on-danger)",
        "danger-hover": "var(--craft-color-danger-hover)",
        ink: "var(--craft-color-ink)",
        muted: "var(--craft-color-muted)",
        line: "var(--craft-color-line)",
        surface: "var(--craft-color-surface)",
        soft: "var(--craft-color-soft)",
        danger: "var(--craft-color-danger)",
        focus: "var(--craft-color-focus)",
      },
      spacing: Object.fromEntries([1,2,3,4,5,6,8,10,12].map(n => [n, `var(--craft-space-${n})`])),
      fontSize: { sm: ["var(--craft-font-sm)", "var(--craft-leading-body)"], base: ["var(--craft-font-md)", "var(--craft-leading-body)"] },
      fontWeight: { semibold: "var(--craft-weight-semibold)" },
      borderRadius: { control: "var(--craft-radius-control)" },
    },
  },
};
