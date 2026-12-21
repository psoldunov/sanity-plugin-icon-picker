import type { ReactElement } from 'react';
import type { IconObject, IconPickerOptions } from '../../types';
import { configurationFromProvider } from '../helpers';
import { getProviderIcons } from '../icons';

type Preview = Pick<IconObject, 'provider' | 'name'> & {
	options?: IconPickerOptions;
};

/**
 * Renders the icon stored in a document.
 *
 * @remarks
 * Only the stored provider is built. The stored name is matched against the
 * icon names first, which is what the picker stores, and against the tags
 * second.
 *
 * @param input - The stored `provider` and `name`, plus the picker `options` used when storing (`outputFormat`, `configurations`).
 * @returns The icon element, or null without a provider or a match.
 */
export const preview = ({
	provider,
	name,
	options = {},
}: Preview): ReactElement | null => {
	if (!provider) return null;

	const config = configurationFromProvider(provider, options);
	if (!config) return null;

	const icons = getProviderIcons(config, options);
	const found =
		icons.find((icon) => icon.name === name) ??
		icons.find((icon) => icon.tags.includes(name));
	return found?.component() || null;
};

/**
 * Converts a stored icon name between the default and the React format.
 *
 * @param name - Existing name: the default name or the React name of the icon.
 * @param provider - Provider id of the icon.
 * @param format - `'react'` returns the React name, otherwise the default name.
 * @param options - Picker options, needed to find icons of custom `configurations`.
 * @returns The icon name in the requested format.
 * @throws When `name` is empty, or no icon of `provider` has that name.
 */
export const migrateIconName = (
	name: string,
	provider: string,
	format?: 'react',
	options: IconPickerOptions = {},
): string => {
	if (!name) {
		throw new Error(`Must specify a name! Got ${name}`);
	}

	const config = configurationFromProvider(provider, options);
	const found = config
		? getProviderIcons(config, { ...options, outputFormat: format }).find(
				(icon) => icon.tags.includes(name),
			)
		: undefined;

	if (!found) {
		throw new Error(
			`Icon with name ${name} for provider ${provider} not found!`,
		);
	}
	const [reactName, defaultName] = found.tags;
	return format === 'react' ? reactName : defaultName;
};
