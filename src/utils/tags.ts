import type { FormatFunction } from '../types';

/**
 * Creates the tags of an icon: its React name and its default name.
 *
 * @remarks
 * Tags make an icon findable by either stored format, so `filter` entries and
 * `preview()` work with names stored before `outputFormat` changed.
 *
 * @param name - The React component name of the icon.
 * @param formatFn - The provider's format function.
 * @returns `[reactName, defaultName]`.
 */
export function createTags(
	name: string,
	formatFn: FormatFunction,
): [string, string] {
	const reactName = formatFn(name, { outputFormat: 'react' });
	const defaultName = formatFn(name, {});
	return [reactName, defaultName];
}
