import { defineConfig, devices } from "@playwright/test";

const port = 3210;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // A new database each run, with one staff account.
    command: "bash tests/e2e/server.sh",
    url: `http://localhost:${port}/api/health`,
    env: { PORT: String(port), E2E_DATABASE_URL: process.env.E2E_DATABASE_URL ?? "" },
    timeout: 60_000,
  },
});
