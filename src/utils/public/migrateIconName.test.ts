import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import type { ProviderConfiguration } from '../../types';
import { migrateIconName } from './utils';

const CUSTOM: ProviderConfiguration = {
	title: 'Custom',
	provider: 'custom',
	icons: () => [
		{
			name: 'rocket',
			component: () => createElement('span'),
			tags: ['RocketIcon', 'rocket'],
		},
	],
};

/** Each row is [provider, React component name, name stored by default]. */
const STORED_NAMES: [string, string, string][] = [
	['fa', 'FaBeer', 'fa-beer'],
	['fa', 'FaArrowCircleUp', 'fa-arrow-circle-up'],
	['fa', 'Fa500Px', '500px'],
	['mdi', 'MdLooks3', 'looks_3'],
	['mdi', 'MdAddCircleOutline', 'add_circle_outline'],
	['fi', 'FiAlertCircle', 'alert-circle'],
	['fi', 'FiCircle', 'circle'],
	['hi', 'HiHome', 'home'],
	['hi', 'HiOutlineAnnotation', 'outline-annotation'],
	['si', 'SiGithub', 'github'],
	['si', 'Si1001Tracklists', '1001-tracklists'],
	['f7', 'ArrowUturnLeft', 'arrow_uturn_left'],
	['f7', 'CartFill', 'cart_fill'],
	['sa', 'AddIcon', 'add'],
	['sa', 'ArrowLeftIcon', 'arrow-left'],
	['sa', 'Progress50Icon', 'progress-50'],
];

describe('migrateIconName', () => {
	it.each(STORED_NAMES)('%s: %s becomes %s', (provider, reactName, stored) => {
		expect(migrateIconName(reactName, provider)).toBe(stored);
	});

	it.each(STORED_NAMES)(
		'%s: %s keeps its React name',
		(provider, reactName) => {
			expect(migrateIconName(reactName, provider, 'react')).toBe(reactName);
		},
	);

	it.each(STORED_NAMES)(
		'%s: %s goes back from %s',
		(provider, reactName, stored) => {
			expect(migrateIconName(stored, provider, 'react')).toBe(reactName);
		},
	);

	it('rejects an empty name before searching', () => {
		expect(() => migrateIconName('', 'fa')).toThrow('Must specify a name');
	});

	it('rejects an unknown icon or provider', () => {
		expect(() => migrateIconName('NopeIcon', 'fa')).toThrow('not found');
		expect(() => migrateIconName('FaBeer', 'nope')).toThrow('not found');
	});

	it('resolves custom configurations passed as options', () => {
		const options = { configurations: [CUSTOM] };
		expect(migrateIconName('RocketIcon', 'custom', undefined, options)).toBe(
			'rocket',
		);
		expect(migrateIconName('rocket', 'custom', 'react', options)).toBe(
			'RocketIcon',
		);
	});
});
