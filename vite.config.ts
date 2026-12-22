import { defineConfig } from 'vitest/config';

const { GITHUB_REF_NAME = 'dev', GITHUB_RUN_NUMBER = '0' } = process.env;

export default defineConfig({
  define: { __VERSION__: JSON.stringify(`${GITHUB_REF_NAME} (${GITHUB_RUN_NUMBER})`) },
  build: { chunkSizeWarningLimit: 1500 },
  test: { include: ['tests/**/*.test.ts'] },
});
