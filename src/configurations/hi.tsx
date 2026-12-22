import decamelize from 'decamelize';
import * as Hi from 'react-icons/hi';
import type { FormatFunction } from '../types';
import { createReactIconsConfiguration } from './reactIcons';

/**
 * Formats a Hero Icons name for storage.
 *
 * @remarks
 * Format reference: https://github.com/tailwindlabs/heroicons. Drops the `Hi`
 * prefix and separates letters followed by numbers, which decamelize leaves
 * joined.
 *
 * @param name - The React component name, for example `HiOutlineAnnotation`.
 * @param options - Picker options; `outputFormat: 'react'` keeps the component name.
 * @returns The component name in react format, otherwise the kebab-case name (`outline-annotation`).
 */
const convertFormat: FormatFunction = (name, options = {}) => {
	if (options.outputFormat === 'react') return name;

	const separator = '-';

	const reactPrefix = name.replace(/^(Hi)(.*$)/, '$2');

	const prefix = reactPrefix.replace(/([a-z])([0-9])/i, `$1${separator}$2`);

	return decamelize(prefix, { separator });
};

export default createReactIconsConfiguration({
	module: Hi,
	title: 'Hero Icons',
	provider: 'hi',
	convertFormat,
});
