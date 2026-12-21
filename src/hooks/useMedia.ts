import { useEffect, useState } from 'react';

/**
 * Picks the value that belongs to the first matching media query.
 *
 * @param mediaQueryLists - Media query lists, ordered like `values`.
 * @param values - Value for each media query, same order as the queries.
 * @param defaultValue - Value used when no media query matches.
 * @returns The value of the first matching query, otherwise `defaultValue`.
 */
const pickValue = (
	mediaQueryLists: MediaQueryList[],
	values: number[],
	defaultValue: number,
): number => {
	const index = mediaQueryLists.findIndex((mql) => mql.matches);
	return values[index] ?? defaultValue;
};

/**
 * Tracks which of several media queries currently matches.
 *
 * @param queries - Media queries, ordered by priority.
 * @param values - Value for each query, same order as `queries`.
 * @param defaultValue - Value used when no query matches.
 * @returns The value of the first matching query, kept current on changes.
 */
export default function useMedia(
	queries: string[],
	values: number[],
	defaultValue: number,
): number {
	const [value, setValue] = useState(() =>
		pickValue(
			queries.map((q) => window.matchMedia(q)),
			values,
			defaultValue,
		),
	);

	useEffect(() => {
		const mediaQueryLists = queries.map((q) => window.matchMedia(q));
		/**
		 * Re-evaluates the media queries after one of them changed.
		 *
		 * @returns Nothing.
		 */
		const handler = () =>
			setValue(pickValue(mediaQueryLists, values, defaultValue));
		for (const mql of mediaQueryLists) mql.addEventListener('change', handler);
		return () => {
			for (const mql of mediaQueryLists)
				mql.removeEventListener('change', handler);
		};
	}, [queries, values, defaultValue]);

	return value;
}
