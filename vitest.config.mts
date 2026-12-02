import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // the published-build tests render every golden case twice (bundle +
    // ES modules); on a loaded machine a single render can exceed the 5s
    // default
    testTimeout: 20000,
    coverage: {
      include: ["src/**"]
    }
  }
});
