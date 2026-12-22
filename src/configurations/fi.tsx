import decamelize from 'decamelize';
import * as Fi from 'react-icons/fi';
import type { FormatFunction } from '../types';
import { createReactIconsConfiguration } from './reactIcons';

/**
 * Formats a Feather icon name for storage.
 *
 * @remarks
 * Drops the `Fi` prefix and separates letters followed by numbers, which
 * decamelize leaves joined.
 *
 * @param name - The React component name, for example `FiAlertCircle`.
 * @param options - Picker options; `outputFormat: 'react'` keeps the component name.
 * @returns The component name in react format, otherwise the kebab-case name (`alert-circle`).
 */
const convertFormat: FormatFunction = (name, options = {}) => {
	if (options.outputFormat === 'react') return name;

	const separator = '-';

	const reactPrefix = name.replace(/^(Fi)(.*$)/, '$2');

	const prefix = reactPrefix.replace(/([a-z])([0-9])/i, `$1${separator}$2`);

	return decamelize(prefix, { separator });
};

export default createReactIconsConfiguration({
	module: Fi,
	title: 'Feather Icons',
	provider: 'fi',
	convertFormat,
});
