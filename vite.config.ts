import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.tsx"],
    // Each isolated DOM worker loads React and React Aria. Bound concurrency
    // to avoid CPU/memory contention on older Intel Macs during full validation.
    maxWorkers: 2,
    // Preserve all user-event interactions and assertions. Allow a finite
    // margin for slower schedulers; real failures and hangs still fail.
    testTimeout: 15_000,
  },
});
