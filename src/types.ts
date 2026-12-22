import type { ReactElement } from 'react';

export interface IconPickerOptions {
	providers?: string[];
	outputFormat?: string;
	storeSvg?: boolean;
	filter?: (string | RegExp)[];
	configurations?: ProviderConfiguration[];
}

export interface IconObject {
	provider: string;
	name: string;
	component: () => ReactElement;
	tags: string[];
	/** Resolves to the icon's svg markup; set by providers whose glyph loads lazily. */
	loadSvg?: () => Promise<string>;
}

type ConfigurationIconObject = Omit<IconObject, 'provider'>;

type ConfigurationIconObjectArray = Array<ConfigurationIconObject>;

export type IconObjectArray = Array<IconObject>;

export type FormatFunction = (
	name: string,
	options: IconPickerOptions,
	reactName?: string,
) => string;

export interface ProviderConfiguration {
	title: string;
	provider: string;
	icons: (options?: IconPickerOptions) => ConfigurationIconObjectArray;
}
