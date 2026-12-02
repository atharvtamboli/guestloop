import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/preview.spec.ts",
  use: {
    baseURL: process.env.PREVIEW_URL || "http://127.0.0.1:4173",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  webServer: process.env.PREVIEW_URL
    ? undefined
    : {
        command: "npm start -- --port 4173 --hostname 127.0.0.1",
        port: 4173,
      },
});
