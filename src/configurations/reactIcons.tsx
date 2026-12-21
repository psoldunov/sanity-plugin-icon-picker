import type { ComponentType } from 'react';
import type { FormatFunction, ProviderConfiguration } from '../types';
import { createTags } from '../utils/tags';

interface ReactIconsProvider {
	module: Record<string, ComponentType>;
	title: string;
	provider: string;
	convertFormat: FormatFunction;
}

/**
 * Builds the configuration of a `react-icons` pack.
 *
 * @param pack - The pack: its `import * as` module, the provider title and id, and the function that formats stored names.
 * @returns A provider configuration with one icon per export of the module.
 */
export function createReactIconsConfiguration({
	module,
	title,
	provider,
	convertFormat,
}: ReactIconsProvider): ProviderConfiguration {
	return {
		title,
		provider,
		icons: (options = {}) =>
			Object.entries(module).map(([name, Icon]) => ({
				name: convertFormat(name, options),
				component: () => <Icon />,
				tags: createTags(name, convertFormat),
			})),
	};
}
