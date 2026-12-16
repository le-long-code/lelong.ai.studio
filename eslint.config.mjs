import { defineConfig } from "eslint/config";
import next from "eslint-config-next";

export default defineConfig([
  {
    ignores: [
      ".next-dev/**",
      ".next/**",
      ".playwright-cli/**",
      ".eslintcache",
      "public/**",
      "content/**",
      "docs/**",
      "src/assets/**",
    ],
  },
  {
    extends: [...next],
  },
]);
