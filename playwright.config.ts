import { defineConfig } from "@playwright/test";

// Allows a compatible system browser when Playwright's download is not available.
const executablePath = process.env.CRAFTUI_CHROMIUM;
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173",
    browserName: "chromium",
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: [{
    command: "npm run dev:catalog -- --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
  },{
    command:"npm run dev:crud -- --port 4174 --strictPort",
    url:"http://127.0.0.1:4174",
    reuseExistingServer:false,
  }],
});
