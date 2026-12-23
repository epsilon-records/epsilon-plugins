import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["**/node_modules/", ".netlify/", "lighthouse-report/"] },
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  js.configs.recommended,
  {
    rules: {
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-script-url": "error",
    },
  },
  {
    files: ["site/**/*.js"],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { project: "./tsconfig.browser.json" },
    },
  },
  {
    files: ["scripts/**/*.mjs", "eslint.config.mjs", "*.mjs"],
    languageOptions: {
      globals: globals.node,
      parserOptions: { project: "./tsconfig.node.json" },
    },
  },
  {
    // Rules that need type information. They catch async and stringification mistakes in plain JS.
    // The no-unsafe-* family is left out: it only reports missing annotations, which this
    // unannotated JavaScript has none of by design.
    files: ["site/**/*.js", "scripts/**/*.mjs", "eslint.config.mjs", "*.mjs"],
    plugins: { "@typescript-eslint": tseslint.plugin },
    languageOptions: { parser: tseslint.parser },
    rules: {
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-array-delete": "error",
      "@typescript-eslint/no-base-to-string": "error",
      "@typescript-eslint/no-floating-promises": [
        "error",
        // node:test returns a promise from test(); the runner waits for the top-level tests.
        { allowForKnownSafeCalls: [{ from: "package", name: "test", package: "node:test" }] },
      ],
      "@typescript-eslint/no-for-in-array": "error",
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: false }],
      "@typescript-eslint/only-throw-error": "error",
      "@typescript-eslint/prefer-promise-reject-errors": "error",
      "@typescript-eslint/restrict-plus-operands": "error",
    },
  },
);
