import decamelize from 'decamelize';
import type { ComponentType } from 'react';
import * as F7 from 'framework7-icons/react';
import { ICON_HEIGHT, ICON_WIDTH } from '../constants';
import type { FormatFunction, ProviderConfiguration } from '../types';
import { createTags } from '../utils/tags';

const iconStyle = { width: ICON_WIDTH, height: ICON_HEIGHT, fontSize: '20px' };

/**
 * Formats a Framework7 icon name for storage.
 *
 * @param name - The React component name, for example `ArrowUturnLeft`.
 * @param options - Picker options; `outputFormat: 'react'` keeps the component name.
 * @returns The component name in react format, otherwise the snake_case name (`arrow_uturn_left`).
 */
const convertFormat: FormatFunction = (name, options = {}) => {
	if (options.outputFormat === 'react') return name;

	const separator = '_';
	const prefix = name.replace(/([a-z])([0-9])/i, `$1${separator}$2`);

	return decamelize(prefix, { separator });
};

const configuration: ProviderConfiguration = {
	title: 'Framework7',
	provider: 'f7',
	icons: (options = {}) =>
		Object.entries<ComponentType<{ style: typeof iconStyle }>>(F7).map(
			([name, Component]) => ({
				name: convertFormat(name, options),
				component: () => <Component style={iconStyle} />,
				tags: createTags(name, convertFormat),
			}),
		),
};

export default configuration;
