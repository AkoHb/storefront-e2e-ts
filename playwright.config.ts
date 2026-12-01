import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3000);
const BASE_URL = process.env.BASE_URL ?? `http://127.0.0.1:${PORT}`;

export default defineConfig({
    testDir: "./tests",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 2 : undefined,
    reporter: [
        ["list"],
        ["html", { open: "never" }],
    ],
    use: {
        baseURL: BASE_URL,
        trace: "on-first-retry",
        screenshot: "only-on-failure",
        video: "retain-on-failure",
    },

    // Autorun Next.js (frontend && backend) before tests
    webServer: {
        command: process.env.CI ? "npm run start" : "npm run dev",
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
    },

    projects: [
        {
            name: "api",
            testDir: "./tests/api",
            use: {
                extraHTTPHeaders: {
                    Accept: "application/json",
                },
            },
        },
        {
            name: "e2e",
            testDir: "./tests/e2e",
            use: { ...devices["Desktop Chrome"] },
        },
        {
            name: "hybrid",
            testDir: "./tests/hybrid",
            use: { ...devices["Desktop Chrome"] },
        },
    ],
});
