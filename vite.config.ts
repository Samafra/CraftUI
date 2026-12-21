import { defineConfig } from "vitest/config";

export default defineConfig({
  build: { target: ["es2022", "safari15.6"] },
  test: { environment: "jsdom", include: ["tests/**/*.test.tsx"] },
});
