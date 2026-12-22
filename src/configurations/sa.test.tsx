import { render, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import sa from './sa';

/**
 * Builds the sa catalog the way the picker does.
 *
 * @param outputFormat - Optional output format passed to the provider.
 * @returns Every Sanity icon.
 */
const catalog = (outputFormat?: string) => sa.icons({ outputFormat });

describe('sa configuration', () => {
	it.each([
		['add', 'AddIcon'],
		['arrow-left', 'ArrowLeftIcon'],
		['th-large', 'ThLargeIcon'],
		['progress-50', 'Progress50Icon'],
	])('tags %s as [%s, key]', (key, reactName) => {
		const icon = catalog().find((entry) => entry.tags[1] === key);
		expect(icon?.tags).toEqual([reactName, key]);
	});

	it('stores the key by default and the React name with outputFormat react', () => {
		/**
		 * Finds the `arrow-left` icon in the catalog of a format.
		 *
		 * @param format - Output format of the catalog, if any.
		 * @returns The `arrow-left` icon object.
		 */
		const byKey = (format?: string) =>
			catalog(format).find((entry) => entry.tags[1] === 'arrow-left');
		expect(byKey()?.name).toBe('arrow-left');
		expect(byKey('react')?.name).toBe('ArrowLeftIcon');
	});

	it('renders an svg right away and its glyph once the icon module loads', async () => {
		const icon = catalog().find((entry) => entry.tags[1] === 'add');
		const { container } = render(icon?.component() as ReactElement);
		expect(container.querySelector('svg')).not.toBeNull();
		await waitFor(() =>
			expect(container.querySelector('svg path')).not.toBeNull(),
		);
	});

	it('loadSvg resolves to the loaded glyph markup', async () => {
		const icon = catalog().find((entry) => entry.tags[1] === 'add');
		const markup = await icon?.loadSvg?.();
		expect(markup).toMatch(/^<svg[^>]*data-sanity-icon="add"/);
		expect(markup).toContain('<path');
	});
});
