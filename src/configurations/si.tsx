import decamelize from 'decamelize';
import * as Si from 'react-icons/si';
import type { FormatFunction } from '../types';
import { createReactIconsConfiguration } from './reactIcons';

/**
 * Formats a Simple Icons name for storage.
 *
 * @param name - The React component name, for example `SiGithub`.
 * @param options - Picker options; `outputFormat: 'react'` keeps the component name.
 * @returns The component name in react format, otherwise the kebab-case name without the `Si` prefix (`github`).
 */
const convertFormat: FormatFunction = (name, options = {}) => {
	if (options.outputFormat === 'react') return name;

	const separator = '-';

	const prefix = name.replace(/^(SiReg|Si)(.*$)/, '$2');

	return decamelize(prefix, { separator });
};

export default createReactIconsConfiguration({
	module: Si,
	title: 'Simple Icons',
	provider: 'si',
	convertFormat,
});
