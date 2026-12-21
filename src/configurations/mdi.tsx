import decamelize from 'decamelize';
import * as Mdi from 'react-icons/md';
import type { FormatFunction } from '../types';
import { createReactIconsConfiguration } from './reactIcons';

/**
 * Formats a Material Design icon name for storage.
 *
 * @remarks
 * Format reference: https://fonts.google.com/icons?selected=Material+Icons.
 * Drops the `Md` prefix and separates letters followed by numbers, which
 * decamelize leaves joined. `3D` is a special case that stays `3d` instead of
 * becoming `3_d`.
 *
 * @param name - The React component name, for example `MdLooks3`.
 * @param options - Picker options; `outputFormat: 'react'` keeps the component name.
 * @returns The component name in react format, otherwise the snake_case name (`looks_3`).
 */
const convertFormat: FormatFunction = (name, options = {}) => {
	if (options.outputFormat === 'react') return name;

	const separator = '_';

	const reactPrefix = name.replace(/^(Md)(.*$)/, '$2');

	const separateLettersPrefix = reactPrefix.replace(
		/([a-z])([0-9])/i,
		`$1${separator}$2`,
	);

	const prefix = separateLettersPrefix.replace(/3D/, (match) =>
		match.toLowerCase(),
	);

	return decamelize(prefix, { separator });
};

export default createReactIconsConfiguration({
	module: Mdi,
	title: 'Material Design',
	provider: 'mdi',
	convertFormat,
});
