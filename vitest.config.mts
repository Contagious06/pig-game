import { defineConfig } from "vitest/config";

// Lets tests use the same "@/" imports as the site.
export default defineConfig({ resolve: { tsconfigPaths: true } });
