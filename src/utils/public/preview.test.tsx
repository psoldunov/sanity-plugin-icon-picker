import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import type { ProviderConfiguration } from '../../types';
import { preview } from './utils';

/**
 * Renders a preview result and returns the text of the first element.
 *
 * @param element - The element returned by `preview()`.
 * @returns The text content of the rendered element, or null for no element.
 */
const textOf = (element: ReturnType<typeof preview>) =>
	element ? render(element).container.textContent : null;

const CUSTOM: ProviderConfiguration = {
	title: 'Custom',
	provider: 'custom',
	icons: (options = {}) => [
		{
			name: options.outputFormat === 'react' ? 'ReactRocket' : 'rocket',
			component: () => <span>rocket</span>,
			tags: ['alias'],
		},
		{
			name: 'alias',
			component: () => <span>by name</span>,
			tags: ['other'],
		},
		{
			name: 'tagged',
			component: () => <span>by tag</span>,
			tags: ['tag-only'],
		},
	],
};

describe('preview', () => {
	it('renders a built-in icon by its stored name', () => {
		const { container } = render(
			preview({ provider: 'fa', name: 'fa-beer' }) as ReactElement,
		);
		expect(container.querySelector('svg')).not.toBeNull();
	});

	it('renders a built-in icon by its React name in react format', () => {
		const { container } = render(
			preview({
				provider: 'fa',
				name: 'FaBeer',
				options: { outputFormat: 'react' },
			}) as ReactElement,
		);
		expect(container.querySelector('svg')).not.toBeNull();
	});

	it('prefers a name match over an earlier tag match', () => {
		const element = preview({
			provider: 'custom',
			name: 'alias',
			options: { configurations: [CUSTOM] },
		});
		expect(textOf(element)).toBe('by name');
	});

	it('falls back to a tag match', () => {
		const element = preview({
			provider: 'custom',
			name: 'tag-only',
			options: { configurations: [CUSTOM] },
		});
		expect(textOf(element)).toBe('by tag');
	});

	it('passes the options to the provider', () => {
		const element = preview({
			provider: 'custom',
			name: 'ReactRocket',
			options: { configurations: [CUSTOM], outputFormat: 'react' },
		});
		expect(textOf(element)).toBe('rocket');
	});

	it('returns null without a provider, or when nothing matches', () => {
		expect(preview({ provider: '', name: 'fa-beer' })).toBeNull();
		expect(preview({ provider: 'fa', name: 'nope' })).toBeNull();
		expect(preview({ provider: 'nope', name: 'fa-beer' })).toBeNull();
	});
});
