import { TextInput } from '@sanity/ui';
import type { ChangeEvent } from 'react';

export type SearchBarOnChange = (e: ChangeEvent<HTMLInputElement>) => void;

interface ISearchBar {
	value: string;
	onChange: SearchBarOnChange;
}

/**
 * Text input for the icon search query.
 *
 * @param props - Component props.
 * @param props.value - Current query text.
 * @param props.onChange - Called when the editor types.
 * @returns The search input.
 */
const SearchBar = ({ value, onChange }: ISearchBar) => {
	return (
		<TextInput
			fontSize={2}
			padding={4}
			value={value}
			placeholder='Search Icons'
			onChange={onChange}
		/>
	);
};

export default SearchBar;
