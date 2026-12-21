import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./vitest.setup.ts'],
		include: ['**/__tests__/*.{ts,tsx,js}', '**/*.{spec,test}.{ts,tsx,js}'],
		exclude: ['**/node_modules/**', '**/dist/**', '.context/**'],
		coverage: {
			provider: 'v8',
			include: ['src/**'],
			exclude: ['src/**/*.test.{ts,tsx}'],
		},
	},
});
