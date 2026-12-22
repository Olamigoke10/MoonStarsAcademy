import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve("src") } },
  test: { include: ["tests/unit/**/*.test.ts"], testTimeout: 20_000, hookTimeout: 30_000 },
});
