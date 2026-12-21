import { describe, expect, it } from 'vitest';
import type { ProviderConfiguration } from '../types';
import { getIcons } from './icons';

/**
 * Builds a custom provider whose icons carry the given names and tags.
 *
 * @param names - Icon names; each icon is tagged with its own name.
 * @returns A provider configuration named `custom`.
 */
const customProvider = (names: string[]): ProviderConfiguration => ({
	title: 'Custom',
	provider: 'custom',
	icons: () =>
		names.map((name) => ({
			name,
			component: () => <span>{name}</span>,
			tags: [name],
		})),
});

describe('getIcons', () => {
	it('filters by exact tag, ignoring case', () => {
		const icons = getIcons({
			configurations: [customProvider(['alpha', 'apple', 'banana'])],
			filter: ['APPLE'],
		});
		expect(icons.map((icon) => icon.name)).toEqual(['apple']);
	});

	it('filters with a RegExp, including one with the g flag', () => {
		const icons = getIcons({
			configurations: [customProvider(['alpha', 'apple', 'banana', 'avocado'])],
			filter: [/^a/g],
		});
		expect(icons.map((icon) => icon.name)).toEqual([
			'alpha',
			'apple',
			'avocado',
		]);
	});

	it('does not change the caller RegExp', () => {
		const pattern = /^a/g;
		getIcons({
			configurations: [customProvider(['alpha', 'apple'])],
			filter: [pattern],
		});
		expect(pattern.lastIndex).toBe(0);
	});

	it('does not add built-in providers when a custom one has no icons', () => {
		expect(getIcons({ configurations: [customProvider([])] })).toEqual([]);
	});

	it('returns the built-in providers when no options are given', () => {
		const providers = new Set(getIcons().map((icon) => icon.provider));
		expect([...providers].sort()).toEqual(
			['f7', 'fa', 'fi', 'hi', 'mdi', 'sa', 'si'].sort(),
		);
	});

	it('limits built-in providers with the providers option', () => {
		const providers = new Set(
			getIcons({ providers: ['fi', 'sa'] }).map((icon) => icon.provider),
		);
		expect([...providers].sort()).toEqual(['fi', 'sa']);
	});

	it('reuses the built-in catalog between calls', () => {
		const first = getIcons({ providers: ['fi'] });
		const second = getIcons({ providers: ['fi'] });
		expect(second[0]).toBe(first[0]);
	});
});
