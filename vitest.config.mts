import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve("."), "server-only": path.resolve("tests/nothing.ts") } },
  test: {
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/e2e/**"],
    globalSetup: ["tests/setup.ts"],
    setupFiles: ["tests/empty.ts"],
    // The tests share one database, so files run one after the other
    fileParallelism: false,
    testTimeout: 20_000,
    coverage: { include: ["lib/server/**", "lib/admin/**", "app/api/**"] },
  },
});
