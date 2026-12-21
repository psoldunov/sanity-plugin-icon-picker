import { Button, Flex, Grid, Spinner, Text } from '@sanity/ui';
import { useEffect, useState } from 'react';
import { List } from 'react-window';
import { styled } from 'styled-components';
import { ALL_CONFIGURATIONS_PROVIDER } from '../constants/config';
import useMedia from '../hooks/useMedia';
import { listToMatrix } from '../utils/helpers';
import type { IconObject, IconObjectArray } from '../types';
import type { ReactNode } from 'react';
import type { RowComponentProps } from 'react-window';

const Wrapper = styled.section`
  height: 200px;
  width: 100%;
  position: relative;
`;

type RowProps = {
  rows: IconObjectArray[];
  renderIcon: (icon: IconObject) => ReactNode;
};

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

const SearchResults = ({
  results,
  selected,
  onSelect,
  filter,
  loading,
  query,
}: ISearchResults) => {
  const [filtered, setFiltered] = useState<IconObjectArray[]>([]);
  const COLUMNS_COUNT = useMedia(
    // Media queries
    ['(min-width: 960px)', '(min-width: 640px)', '(min-width: 512px)'],
    // Column counts (relates to above media queries by array index)
    [6, 4, 2],
    // Default column count
    1,
  );

  const getFiltered = (items: IconObjectArray) => {
    if (!filter || filter === ALL_CONFIGURATIONS_PROVIDER) return items;
    return items.filter((item) => item.provider === filter);
  };

  const updateIcons = (cols: number) => {
    const icons = getFiltered(results);
    const mappedIcons = listToMatrix(Object.values(icons), cols);
    setFiltered(mappedIcons);
  };

  useEffect(() => {
    updateIcons(COLUMNS_COUNT);
  }, [results, COLUMNS_COUNT]);

  const createIconButton = (icon: IconObject) => (
    <Button
      key={icon.provider.concat(icon.name)}
      mode="ghost"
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
          align="center"
          justify="center"
          style={{ width: '100%', height: '100%', position: 'absolute' }}
        >
          <Spinner size={4} muted />
        </Flex>
      )}
      {!loading && !!filtered.length && (
        <List
          rowComponent={Row}
          rowCount={filtered.length}
          rowHeight={45}
          rowProps={{ rows: filtered, renderIcon: createIconButton }}
          defaultHeight={200}
          style={{ height: '100%' }}
        />
      )}
      {!loading && !filtered.length && (
        <Flex
          align="center"
          justify="center"
          style={{ width: '100%', height: '100%', position: 'absolute' }}
        >
          <Text>{`No results found for "${query}"`}</Text>
        </Flex>
      )}
    </Wrapper>
  );
};

export default SearchResults;
