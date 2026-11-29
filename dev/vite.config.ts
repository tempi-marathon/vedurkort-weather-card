import { defineConfig } from "vite";
import { resolve } from "node:path";

/** Dev-only preview server (`npm run preview`). Not part of the shipped bundle. */
export default defineConfig({
  root: __dirname,
  server: { open: "/index.html", fs: { allow: [resolve(__dirname, "..")] } },
  assetsInclude: ["**/*.svg"],
});
