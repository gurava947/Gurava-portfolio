import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

// One lint setup for every app and package. Code that runs in the browser lives in a src folder,
// everything else runs in Node.
export default [
  {
    ignores: [
      "**/dist/**",
      "**/.turbo/**",
      "**/.lighthouseci/**",
      "_analysis/**",
      // Third-party bundles, and course work that is kept exactly as it was handed in. The catalogue
      // build copies the second one into the site.
      "apps/web/public/**",
      "apps/web/src/projects/**",
      "packages/catalog/source/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    languageOptions: { ecmaVersion: 2024, globals: globals.node },
  },
  {
    files: ["**/src/**/*.{js,jsx}", "packages/config/setup-dom.js"],
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
];
