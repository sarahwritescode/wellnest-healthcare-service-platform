import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "node24",
  outDir: "dist",
  clean: true,
  sourcemap: true,
  // @wellnest/shared is shipped as TypeScript source, so it must be bundled
  // into the output instead of being loaded from node_modules at runtime.
  noExternal: ["@wellnest/shared"],
});
