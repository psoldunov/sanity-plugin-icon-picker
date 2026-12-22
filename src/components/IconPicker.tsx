import { Card, Text } from '@sanity/ui';
import { useToast } from '@sanity/ui/toast';
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconContext } from 'react-icons';
import type { ObjectInputProps } from 'sanity';
import { set, setIfMissing, unset } from 'sanity';
import {
	ALL_CONFIGURATIONS_PROVIDER,
	ICON_HEIGHT,
	ICON_WIDTH,
} from '../constants';
import { OptionsProvider } from '../hooks/useOptions';
import { useQuery } from '../hooks/useQuery';
import type { IconObject, IconPickerOptions } from '../types';
import { findStoredIcon, getSupportedProviders } from '../utils/helpers';
import type { MenuClickCallback } from './Menu';
import Menu, { Action } from './Menu';
import Popup from './Popup';
import type { SearchBarOnChange } from './SearchBar';
import SearchBar from './SearchBar';
import type { SearchResultsOnSelectCallback } from './SearchResults';
import SearchResults from './SearchResults';
import { TabList, TabPanel, Tabs } from './Tabs';

/** Options used when the schema type declares none; one shared reference keeps memoization stable. */
const NO_OPTIONS: IconPickerOptions = {};

/**
 * Sanity input for the `iconPicker` object type.
 *
 * @param props - Sanity object input props.
 * @param props.schemaType - Schema type; its `options` configure the picker.
 * @param props.value - Stored `{provider, name, svg?}` value, if any.
 * @param props.readOnly - Blocks all writes when true.
 * @param props.onChange - Receives the patches that change the field.
 * @returns The picker trigger and its icon search popup.
 */
const IconPicker = ({
	schemaType,
	value = {},
	readOnly,
	onChange,
}: ObjectInputProps) => {
	const options: IconPickerOptions = schemaType.options ?? NO_OPTIONS;
	const [isPopupOpen, setIsPopupOpen] = useState(false);
	const toast = useToast();
	const pick = useRef(0);
	const readOnlyRef = useRef(readOnly);
	readOnlyRef.current = readOnly;
	useEffect(
		() => () => {
			pick.current += 1;
		},
		[],
	);

	/**
	 * Tells whether a pending pick can no longer write.
	 *
	 * @param captured - Pick counter value taken when the pick started.
	 * @returns True when a newer pick, a delete or an unmount moved the counter, or the field is read-only.
	 */
	const isStale = (captured: number) =>
		captured !== pick.current || readOnlyRef.current;
	const { query, loading, icons, results, setQuery } = useQuery(options);

	const selected = useMemo<IconObject | null>(() => {
		if (!value.name) return null;
		const found = findStoredIcon(icons, value.provider, value.name);
		if (found) return found;
		return {
			provider: value.provider,
			name: value.name,
			tags: [],
			component: () => <Text size={1}>{value.name}</Text>,
		};
	}, [icons, value.provider, value.name]);

	/**
	 * Clears the stored icon.
	 *
	 * @returns Nothing; does nothing while the field is read-only.
	 */
	const unsetIcon = () => {
		if (readOnly) return;
		pick.current += 1;
		onChange(unset());
	};

	/**
	 * Stores the clicked icon, or clears the field when it is already stored.
	 *
	 * @param icon - Icon the editor picked.
	 * @param ele - Button that holds the rendered icon, used to read its svg.
	 * @returns Nothing; with `storeSvg` and a lazy icon the write happens once the markup has loaded.
	 */
	const setIcon: SearchResultsOnSelectCallback = (
		icon: IconObject,
		ele: HTMLButtonElement,
	) => {
		if (readOnly) return;
		if (
			selected &&
			icon.provider === selected.provider &&
			icon.name === selected.name
		)
			return unsetIcon();
		pick.current += 1;
		const current = pick.current;

		/**
		 * Writes the picked icon to the field unless a newer pick, a read-only
		 * field or an unmounted input made it stale.
		 *
		 * @param svg - Markup to store; the stored svg is cleared when missing.
		 * @returns Nothing.
		 */
		const commit = (svg?: string) => {
			if (isStale(current)) return;
			onChange([
				setIfMissing({
					_type: schemaType.name,
				}),
				set(icon.name, ['name']),
				set(icon.provider, ['provider']),
				svg ? set(svg, ['svg']) : unset(['svg']),
			]);
		};

		if (!options.storeSvg) return commit();
		if (!icon.loadSvg) return commit(ele.querySelector('svg')?.outerHTML);
		icon.loadSvg().then(commit, () => {
			if (isStale(current)) return;
			toast.push({
				status: 'warning',
				title: 'Saved without inline SVG',
				description: `The icon ${icon.name} was saved, but its SVG could not be loaded.`,
			});
			commit();
		});
	};

	/**
	 * Closes the popup and resets the search.
	 *
	 * @returns Nothing.
	 */
	const closePopup = () => {
		setIsPopupOpen(false);
		setQuery('');
	};

	/**
	 * Updates the search query from the search box.
	 *
	 * @param e - Change event of the search input.
	 * @returns Nothing.
	 */
	const onQueryChange: SearchBarOnChange = (e) => {
		setQuery(e.target.value);
	};

	/**
	 * Runs the action chosen in the trigger menu.
	 *
	 * @param action - Action the editor chose.
	 * @returns Nothing.
	 */
	const handleMenuClick: MenuClickCallback = (action) => {
		if (action === Action.open) setIsPopupOpen(true);
		if (action === Action.delete) unsetIcon();
	};

	const providers = getSupportedProviders(options);
	const tabProviders = [ALL_CONFIGURATIONS_PROVIDER, ...providers];
	const hideTabs = providers.length === 1;
	const searchResultsProps = {
		onSelect: setIcon,
		results,
		selected,
		loading,
		query,
	};

	return (
		<Card>
			<OptionsProvider options={options}>
				<IconContext.Provider
					value={{ style: { width: ICON_WIDTH, height: ICON_HEIGHT } }}
				>
					<Menu
						onClick={handleMenuClick}
						selected={selected}
						readOnly={readOnly}
					/>

					<Popup onClose={closePopup} isOpen={isPopupOpen}>
						<SearchBar value={query} onChange={onQueryChange} />
						{hideTabs ? (
							<SearchResults {...searchResultsProps} />
						) : (
							<Tabs>
								<TabList providers={tabProviders} />
								{tabProviders.map((provider) => (
									<TabPanel key={provider} provider={provider}>
										<SearchResults {...searchResultsProps} filter={provider} />
									</TabPanel>
								))}
							</Tabs>
						)}
					</Popup>
				</IconContext.Provider>
			</OptionsProvider>
		</Card>
	);
};

export default IconPicker;
