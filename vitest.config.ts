/**
 * Vitest setup for the theme maths gates.
 *
 * These suites are pure number crunching over `src/lib/theme`: no DOM, no React,
 * no Next.js runtime. So the environment stays 'node' (jsdom would cost seconds
 * per run for nothing) and no plugins are registered. The only thing that has to
 * be reproduced from the Next build is the `@/*` path alias declared in
 * tsconfig.json, because the theme modules import each other through it.
 *
 * `include` is scoped to src so that anything dropped in public/ or scripts/ by
 * the asset generators can never be picked up as a test.
 */

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
