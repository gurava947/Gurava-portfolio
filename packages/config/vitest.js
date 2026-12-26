import { fileURLToPath } from "node:url";

// Shared by every workspace whose tests draw components.
export const domTests = {
  globals: true,
  environment: "jsdom",
  setupFiles: fileURLToPath(new URL("./setup-dom.js", import.meta.url)),
  css: true,
  include: ["src/**/*.test.{js,jsx,ts,tsx}"],
};
