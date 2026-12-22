import decamelize from 'decamelize';
import * as Fa from 'react-icons/fa';
import type { FormatFunction } from '../types';
import { createReactIconsConfiguration } from './reactIcons';

/** Icons whose default name drops the `fa-` prefix, keyed by the name without `Fa` or `FaReg`. */
const SPECIAL_NAMES: { [key: string]: string } = {
	Draft2Digital: 'draft2digital',
	'500Px': '500px',
};

/**
 * Formats a Font Awesome icon name for storage.
 *
 * @remarks
 * Format reference: https://fontawesome.com/v5/cheatsheet/free/
 *
 * @param name - The React component name, for example `FaArrowCircleUp`.
 * @param options - Picker options; `outputFormat: 'react'` keeps the component name.
 * @returns The component name in react format, otherwise the kebab-case name with its `fa-` prefix (`fa-arrow-circle-up`), except for the special names.
 */
const convertFormat: FormatFunction = (name, options = {}) => {
	if (options.outputFormat === 'react') return name;

	const separator = '-';

	const prefix = name.replace(/^(FaReg|Fa)(.*$)/, '$2');

	if (SPECIAL_NAMES[prefix]) return SPECIAL_NAMES[prefix];

	return decamelize(name, { separator });
};

export default createReactIconsConfiguration({
	module: Fa,
	title: 'Font Awesome',
	provider: 'fa',
	convertFormat,
});
