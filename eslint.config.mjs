import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { defineConfig, globalIgnores } from "eslint/config";

/** Values reach the database only through sql`…` of lib/server/db.ts, which keeps them apart from the text */
const noRawQueries = [
  { selector: "CallExpression[callee.property.name='query']", message: "Use db.rows, db.first or db.run with sql`…`." },
  { selector: "CallExpression[callee.name='sql']", message: "Write sql`…`, not sql(…), so that values stay values." },
  { selector: "NewExpression[callee.name='Sql']", message: "Write sql`…`." },
];

export default defineConfig([
  globalIgnores(["archive/**", ".next*/**", "public/**", "coverage/**", "test-results/**", "playwright-report/**", "next-env.d.ts"]),
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      eqeqeq: ["error", "smart"],
      "no-eval": "error",
      "no-implied-eval": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }],
      // The panel resets its forms this way on purpose. It costs one more render, and is no mistake.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    // These need the types, and find a forgotten "await"
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: false }],
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/switch-exhaustiveness-check": ["error", { considerDefaultExhaustiveForUnions: true }],
    },
  },
  {
    files: ["app/**", "lib/**", "components/**", "hooks/**", "proxy.ts"],
    ignores: ["lib/server/db.ts"],
    rules: {
      "no-restricted-imports": ["error", { paths: [{ name: "pg", message: "Use db and sql from lib/server/db.ts." }] }],
      "no-restricted-syntax": ["error", ...noRawQueries],
    },
  },
  {
    // The log leaves out what is personal or secret. The console does not.
    files: ["app/api/**", "lib/server/**", "proxy.ts"],
    ignores: ["lib/server/log.ts"],
    rules: { "no-console": "error" },
  },
]);
