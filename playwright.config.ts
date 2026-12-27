import { defineConfig, devices } from "@playwright/test";

/**
 * Two servers: one without a database, which is the demo, and one with.
 *
 *   npm run test:e2e                    starts both in development mode
 *   E2E_BUILT=1 npm run test:e2e        uses the builds in .next and .next-live, like .github/workflows/ci.yml does
 *
 * E2E_APP_DATABASE_URL is the same database with the limited role that the app should use, see scripts/app-role.sql.
 * E2E_DATABASE_URL names a database that is emptied, so there has to be "test" in its name.
 *
 * E2E_SERVER is the address of a fresh installation of deploy/ that nobody has set up yet, and E2E_SETUP_CODE its code. Then only the
 * tests with accounts run, there. They write into it, so never use the live site. E2E_SERVER_IP says where it is without a DNS.
 */
const installed = process.env.E2E_SERVER;
const port = Number(process.env.E2E_PORT ?? 3115);
const database = process.env.E2E_DATABASE_URL ?? "postgres://clipbomber_owner:local-owner@localhost:5433/clipbomber_test";
const isBuilt = !!process.env.E2E_BUILT;
const server = (number: number, folder: string, env: Record<string, string>) => ({
  command: `npx next ${isBuilt ? "start" : "dev"} -p ${port + number}`,
  url: `http://localhost:${port + number}/api/health`,
  timeout: 120_000,
  env: { NEXT_TELEMETRY_DISABLED: "1", NEXT_DIST_DIR: folder, ...env },
});

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: installed ? undefined : "./tests/e2e/setup.ts",
  // The tests of one mode share their server, and those with accounts build on each other
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    channel: undefined,
    // A trace would keep passwords and codes
    trace: "off",
    screenshot: "only-on-failure",
    contextOptions: { reducedMotion: "reduce" },
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined,
      args:
        installed && process.env.E2E_SERVER_IP
          ? ["--no-proxy-server", `--host-resolver-rules=MAP ${new URL(installed).hostname} ${process.env.E2E_SERVER_IP}`]
          : [],
    },
    // Without a public name, its certificate comes from its own Caddy
    ignoreHTTPSErrors: !!installed,
  },
  projects: installed
    ? [{ name: "server", testMatch: "live.spec.ts", use: { baseURL: installed } }]
    : [
        { name: "demo", testMatch: "demo.spec.ts", use: { baseURL: `http://localhost:${port}` } },
        { name: "live", testMatch: "live.spec.ts", use: { baseURL: `http://localhost:${port + 1}` } },
      ],
  webServer: installed
    ? undefined
    : [
        server(0, isBuilt ? ".next" : ".next-e2e-demo", { DATABASE_URL: "", APP_SECRET: "" }),
        server(1, isBuilt ? ".next-live" : ".next-e2e-live", {
          DATABASE_URL: process.env.E2E_APP_DATABASE_URL ?? database,
          APP_SECRET: "only-for-tests-0123456789-0123456789",
          SETUP_CODE: "setup-code-for-tests",
          UPLOADS_DIR: "test-results/uploads",
        }),
      ],
});
