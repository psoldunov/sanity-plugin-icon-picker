import { Button, Flex, Grid, Spinner, Text } from '@sanity/ui';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import type { RowComponentProps } from 'react-window';
import { List } from 'react-window';
import { styled } from 'styled-components';
import { ALL_CONFIGURATIONS_PROVIDER } from '../constants/config';
import useMedia from '../hooks/useMedia';
import type { IconObject, IconObjectArray } from '../types';
import { listToMatrix } from '../utils/helpers';

const Wrapper = styled.section`
  height: 200px;
  width: 100%;
  position: relative;
`;

/** Media queries for the column counts in `COLUMN_COUNTS`, same order. */
const COLUMN_QUERIES = [
	'(min-width: 960px)',
	'(min-width: 640px)',
	'(min-width: 512px)',
];

/** Column count for each query in `COLUMN_QUERIES`, same order. */
const COLUMN_COUNTS = [6, 4, 2];

/** Column count when no query in `COLUMN_QUERIES` matches. */
const DEFAULT_COLUMN_COUNT = 1;

type RowProps = {
	rows: IconObjectArray[];
	renderIcon: (icon: IconObject) => ReactNode;
};

/**
 * Renders one virtualized row of icon buttons.
 *
 * @param props - Row props from react-window.
 * @param props.index - Index of the row to render.
 * @param props.style - Positioning style from react-window.
 * @param props.rows - Icons grouped into rows.
 * @param props.renderIcon - Renders one icon as a button.
 * @returns A grid holding the row's icon buttons.
 */
const Row = ({
	index,
	style,
	rows,
	renderIcon,
}: RowComponentProps<RowProps>) => {
	return (
		<Grid
			key={index.toString()}
			style={style}
			gridTemplateColumns={[1, 2, 4, 6]}
			gap={[1, 1, 1, 1]}
		>
			{rows[index].map(renderIcon)}
		</Grid>
	);
};

export type SearchResultsOnSelectCallback = (
	icon: IconObject,
	ele: HTMLButtonElement,
) => void;

interface ISearchResults {
	results: IconObjectArray;
	selected: IconObject | null;
	onSelect: SearchResultsOnSelectCallback;
	filter?: string;
	loading: boolean;
	query: string;
}

/**
 * Shows the matching icons as a virtualized grid, a spinner or an empty note.
 *
 * @param props - Component props.
 * @param props.results - Icons that match the current query.
 * @param props.selected - Icon currently stored in the field, if any.
 * @param props.onSelect - Called with the icon and its button when one is clicked.
 * @param props.filter - Provider to restrict the grid to; all providers when omitted.
 * @param props.loading - Whether the search is still running.
 * @param props.query - Current query, shown in the empty note.
 * @returns The results area.
 */
const SearchResults = ({
	results,
	selected,
	onSelect,
	filter,
	loading,
	query,
}: ISearchResults) => {
	const columnsCount = useMedia(
		COLUMN_QUERIES,
		COLUMN_COUNTS,
		DEFAULT_COLUMN_COUNT,
	);

	const rows = useMemo(() => {
		const icons =
			!filter || filter === ALL_CONFIGURATIONS_PROVIDER
				? results
				: results.filter((item) => item.provider === filter);
		return listToMatrix(icons, columnsCount);
	}, [results, filter, columnsCount]);

	/**
	 * Renders one icon as a selectable button.
	 *
	 * @param icon - Icon to render.
	 * @returns A button that selects the icon on click.
	 */
	const createIconButton = (icon: IconObject) => (
		<Button
			key={icon.provider.concat(icon.name)}
			mode='ghost'
			onClick={(event) => onSelect(icon, event.currentTarget)}
			text={<icon.component />}
			style={{ marginTop: '5px' }}
			selected={
				!!selected &&
				selected.provider === icon.provider &&
				icon.name === selected.name
			}
		/>
	);

	return (
		<Wrapper>
			{loading && (
				<Flex
					align='center'
					justify='center'
					style={{ width: '100%', height: '100%', position: 'absolute' }}
				>
					<Spinner size={4} muted />
				</Flex>
			)}
			{!loading && !!rows.length && (
				<List
					rowComponent={Row}
					rowCount={rows.length}
					rowHeight={45}
					rowProps={{ rows, renderIcon: createIconButton }}
					defaultHeight={200}
					style={{ height: '100%' }}
				/>
			)}
			{!loading && !rows.length && (
				<Flex
					align='center'
					justify='center'
					style={{ width: '100%', height: '100%', position: 'absolute' }}
				>
					<Text>{`No results found for "${query}"`}</Text>
				</Flex>
			)}
		</Wrapper>
	);
};

export default SearchResults;
