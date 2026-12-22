import { Icon, type IconSymbol, iconImports, icons } from '@sanity/icons';
import { ICON_HEIGHT, ICON_WIDTH } from '../constants';
import type { FormatFunction, ProviderConfiguration } from '../types';
import { renderToMarkup } from '../utils/markup';

/**
 * Derives the React export name of a Sanity icon from its kebab-case key.
 *
 * @remarks
 * `@sanity/icons` 5 no longer exports the icon components from its root entry
 * and its `icons` map holds `React.lazy` objects, so the name cannot be read
 * from the component. PascalCase plus an `Icon` suffix reproduces the name of
 * every icon, for example `arrow-left` becomes `ArrowLeftIcon`.
 *
 * @param key - Key of the icon in the `icons` map.
 * @returns The React component name, for example `ArrowLeftIcon`.
 */
const toReactName = (key: string): string =>
	`${key
		.split('-')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join('')}Icon`;

/**
 * Picks the stored name of a Sanity icon.
 *
 * @param name - The icon key, for example `arrow-left`.
 * @param options - Picker options; `outputFormat: 'react'` selects the React name.
 * @param reactName - The React name, for example `ArrowLeftIcon`.
 * @returns The React name in react format, the key otherwise.
 */
const convertFormat: FormatFunction = (name, options, reactName) => {
	if (options.outputFormat === 'react') return reactName || name;
	return name;
};

const configuration: ProviderConfiguration = {
	title: 'Sanity Icons',
	provider: 'sa',
	icons: (options = {}) =>
		(Object.keys(icons) as IconSymbol[]).map((key) => {
			const reactName = toReactName(key);

			return {
				name: convertFormat(key, options, reactName),
				component: () => (
					<Icon symbol={key} width={ICON_WIDTH} height={ICON_HEIGHT} />
				),
				tags: [reactName, key],
				loadSvg: async () => {
					const { default: Glyph } = await iconImports[key]();
					const markup = renderToMarkup(
						<Glyph width={ICON_WIDTH} height={ICON_HEIGHT} />,
					);
					if (!markup) throw new Error(`Icon ${key} rendered no markup`);
					return markup;
				},
			};
		}),
};

export default configuration;
