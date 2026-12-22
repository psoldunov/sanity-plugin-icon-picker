import CONFIGURATIONS from '../configurations';
import {
	ALL_CONFIGURATIONS_PROVIDER,
	ALL_CONFIGURATIONS_TITLE,
} from '../constants';
import type {
	IconObject,
	IconObjectArray,
	IconPickerOptions,
	ProviderConfiguration,
} from '../types';

/**
 * Resolves which providers are active for the given options.
 *
 * @param options - Picker options; `providers` limits the built-ins and `configurations` adds custom ones.
 * @returns The listed built-in providers plus the custom ones, or every built-in provider when neither is set.
 */
export function getSupportedProviders(
	options: IconPickerOptions = {},
): string[] {
	const builtIn = CONFIGURATIONS.map((config) => config.provider);
	const providers = [
		...(options.providers || []).filter((provider) =>
			builtIn.includes(provider),
		),
		...(options.configurations || []).map((config) => config.provider),
	];

	return providers.length ? providers : builtIn;
}

/**
 * Finds the icon a stored value points at.
 *
 * @remarks
 * An exact name match beats a tag match, because custom configurations can
 * give an icon a tag that equals another icon's name.
 *
 * @param icons - Icons to search.
 * @param provider - Stored provider id.
 * @param name - Stored icon name.
 * @returns The icon of `provider` named `name`, else the first one tagged `name`, else undefined.
 */
export function findStoredIcon(
	icons: IconObjectArray,
	provider: string,
	name: string,
): IconObject | undefined {
	const ofProvider = icons.filter((icon) => icon.provider === provider);
	return (
		ofProvider.find((icon) => icon.name === name) ??
		ofProvider.find((icon) => icon.tags.includes(name))
	);
}

/**
 * Finds the configuration of a provider, built-in ones first.
 *
 * @param provider - Provider id.
 * @param options - Picker options; `configurations` adds custom providers.
 * @returns The configuration, or undefined at runtime for an unknown provider.
 */
export function configurationFromProvider(
	provider: string,
	options: IconPickerOptions,
): ProviderConfiguration {
	const configurations = [...CONFIGURATIONS, ...(options.configurations || [])];
	return configurations.find(
		(config) => config.provider === provider,
	) as ProviderConfiguration;
}

/**
 * Looks up the display title of a provider.
 *
 * @param provider - Provider id, or the id of the "all icons" pseudo provider.
 * @param options - Picker options; `configurations` adds custom providers.
 * @returns The provider's title.
 */
export const configurationTitleFromProvider = (
	provider: string,
	options: IconPickerOptions,
): string => {
	if (provider === ALL_CONFIGURATIONS_PROVIDER) return ALL_CONFIGURATIONS_TITLE;
	return configurationFromProvider(provider, options).title;
};

/**
 * Splits a list into rows.
 *
 * @param list - Icons to split.
 * @param elementsPerSubArray - Row length, at least 1.
 * @returns Rows of up to `elementsPerSubArray` icons; the last row may be shorter.
 */
export function listToMatrix(
	list: IconObjectArray,
	elementsPerSubArray: number,
): Array<IconObjectArray> {
	return Array.from(
		{ length: Math.ceil(list.length / elementsPerSubArray) },
		(_, row) =>
			list.slice(row * elementsPerSubArray, (row + 1) * elementsPerSubArray),
	);
}
