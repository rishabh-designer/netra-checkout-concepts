import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Unit tests for the BimaNetra UI's pure logic (netra/**/*.test.ts).
// The aliases mirror tsconfig.json's paths.
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@netra\//, replacement: root("./netra/") },
      { find: /^@\//, replacement: root("./") },
    ],
  },
  test: {
    include: ["netra/**/*.test.ts"],
    environment: "node",
  },
});
