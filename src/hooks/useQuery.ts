import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { LOADING_TIMER_MS } from '../constants';
import type { IconObjectArray, IconPickerOptions } from '../types';
import { getIcons } from '../utils/icons';

interface UseQueryResult {
	query: string;
	loading: boolean;
	icons: IconObjectArray;
	results: IconObjectArray;
	setQuery: Dispatch<SetStateAction<string>>;
}

/**
 * Searches the icon catalog by name, debounced by `LOADING_TIMER_MS`.
 *
 * @param options - Icon picker options that decide which icons the catalog holds.
 * @returns The query text and its setter, the loading flag, the full catalog
 * (`icons`) and the catalog filtered by the query (`results`).
 */
export const useQuery = (options: IconPickerOptions): UseQueryResult => {
	const [query, setQuery] = useState('');
	const [loading, setLoading] = useState(true);
	const [results, setResults] = useState<IconObjectArray>([]);
	const icons = useMemo(() => getIcons(options), [options]);

	useEffect(() => {
		setLoading(true);
		const timer = setTimeout(() => {
			const needle = query.toLowerCase();
			setResults(
				icons.filter(({ name }) => name.toLowerCase().includes(needle)),
			);
			setLoading(false);
		}, LOADING_TIMER_MS);
		return () => clearTimeout(timer);
	}, [query, icons]);

	return { query, loading, icons, results, setQuery };
};
