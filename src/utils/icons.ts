import CONFIGURATIONS from '../configurations';
import type {
	IconObjectArray,
	IconPickerOptions,
	ProviderConfiguration,
} from '../types';
import { getSupportedProviders } from './helpers';

const builtInCatalogs = new Map<string, IconObjectArray>();

/**
 * Turns a filter RegExp into one that keeps no state between `test()` calls.
 *
 * @remarks
 * A RegExp with the `g` or `y` flag moves `lastIndex` on every `test()`, so
 * `/^a/g` would accept `alpha` and then reject `apple`.
 *
 * @param pattern - The RegExp from the `filter` option.
 * @returns A copy without the `g` and `y` flags.
 */
const withoutStatefulFlags = (pattern: RegExp): RegExp =>
	new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ''));

/**
 * Keeps the icons that have a tag matching one of the `filter` entries.
 *
 * @param icons - Icons to filter.
 * @param options - Picker options; `filter` holds exact strings or RegExps.
 * @returns The icons unchanged when there is no filter, otherwise the matches.
 */
function getFiltered(
	icons: IconObjectArray,
	options: IconPickerOptions,
): IconObjectArray {
	const filter = options.filter || [];

	if (!filter.length) return icons;

	const matchers = filter.map((entry = ''): ((tag: string) => boolean) => {
		if (typeof entry === 'object') {
			const pattern = withoutStatefulFlags(entry);
			return (tag) => pattern.test(tag);
		}
		return (tag) => entry.toLowerCase() === tag.toLowerCase();
	});

	return icons.filter(({ tags }) =>
		matchers.some((matches) => tags.some(matches)),
	);
}

/**
 * Lists the icons of one provider.
 *
 * @remarks
 * Built-in catalogs hold thousands of icons, so they are built once per
 * provider and output format and shared afterwards; treat the result as
 * read-only. Custom configurations are user code and are called every time.
 *
 * @param config - The provider configuration.
 * @param options - Picker options; `outputFormat` selects the stored names.
 * @returns The provider's icons, each with its provider attached.
 */
export function getProviderIcons(
	config: ProviderConfiguration,
	options: IconPickerOptions = {},
): IconObjectArray {
	/**
	 * Calls the configuration and attaches the provider id to each icon.
	 *
	 * @returns The configuration's icons, each with `provider` set.
	 */
	const build = (): IconObjectArray =>
		config
			.icons(options)
			.map((icon) => ({ ...icon, provider: config.provider }));

	if (!CONFIGURATIONS.includes(config)) return build();

	const key = `${config.provider}:${options.outputFormat ?? ''}`;
	const cached = builtInCatalogs.get(key);
	if (cached) return cached;

	const icons = build();
	builtInCatalogs.set(key, icons);
	return icons;
}

/**
 * Lists the icons the picker offers for the given options.
 *
 * @param options - Picker options: `providers`, `configurations`, `filter` and `outputFormat`.
 * @returns Icons of the supported built-in providers followed by those of the custom configurations, filtered.
 */
export function getIcons(options: IconPickerOptions = {}): IconObjectArray {
	const supportedProviders = getSupportedProviders(options);
	const builtIn = CONFIGURATIONS.filter((config) =>
		supportedProviders.includes(config.provider),
	);

	return getFiltered(
		[...builtIn, ...(options.configurations || [])].flatMap((config) =>
			getProviderIcons(config, options),
		),
		options,
	);
}
