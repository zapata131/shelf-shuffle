import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "node",
    // SAMPLE_OUT switches to the visual sample renderer in scripts/, which is not a test.
    include: process.env.SAMPLE_OUT ? ["scripts/**/*.test.tsx"] : ["src/**/*.test.ts", "src/**/*.test.tsx"],
    passWithNoTests: true,
    testTimeout: 60000,
  },
});
