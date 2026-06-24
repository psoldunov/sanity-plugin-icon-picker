import type { JestConfigWithTsJest } from 'ts-jest';

const config: JestConfigWithTsJest = {
  preset: 'ts-jest/presets/js-with-ts',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testMatch: [
    '**/__tests__/*.+(ts|tsx|js)',
    '**/?(*.)+(spec|test).+(ts|tsx|js)',
  ],
  // decamelize ships as pure ESM, so it must be transformed instead of
  // being ignored along with the rest of node_modules.
  transformIgnorePatterns: ['/node_modules/(?!decamelize/)'],
};

export default config;
