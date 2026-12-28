import { defineConfig } from 'vitest/config';

// Unit tests cover the parts of the explorer that are pure logic — collision, movement,
// place data, the walkable layout — so they run in Node without a browser or a GPU.
export default defineConfig({
  test: {
    environment: 'node',
    // Some tests walk the whole mosque on foot: seconds of work each on a busy computer.
    testTimeout: 20_000,
    include: ['tests/**/*.test.ts'],
  },
});
