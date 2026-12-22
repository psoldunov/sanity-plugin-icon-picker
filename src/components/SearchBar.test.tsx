import userEvent from '@testing-library/user-event';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import { render } from '../../test/utils';
import SearchBar from './SearchBar';

/**
 * Search bar controlled by local state, reporting each change to a spy.
 *
 * @param props - Component props.
 * @param props.initialValue - Starting value of the input.
 * @param props.onSpy - Called with every change event.
 * @returns The controlled search bar.
 */
function ControlledSearchBar({
	initialValue,
	onSpy,
}: {
	initialValue: string;
	onSpy: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
	const [value, setValue] = useState(initialValue);

	return (
		<SearchBar
			value={value}
			onChange={(e) => {
				onSpy(e);
				setValue(e.target.value);
			}}
		/>
	);
}

/**
 * Renders the search bar as a controlled input that keeps its own value.
 *
 * @param initialValue - Starting value of the input.
 * @returns The render result plus the `onChange` spy the input calls.
 */
function renderControlledComponent(initialValue: string) {
	const mockOnChange = vi.fn();

	return {
		...render(
			<ControlledSearchBar initialValue={initialValue} onSpy={mockOnChange} />,
		),
		mockOnChange,
	};
}

describe('SearchBar', () => {
	const INITIAL_VALUE = 'test123';
	const mockOnChangeHandler = vi.fn();

	it('renders correctly', () => {
		const { getByPlaceholderText } = render(
			<SearchBar value='' onChange={mockOnChangeHandler} />,
		);
		expect(getByPlaceholderText('Search Icons')).toBeInTheDocument();
	});

	it('renders value prop', () => {
		const { getByDisplayValue } = render(
			<SearchBar value='test value' onChange={mockOnChangeHandler} />,
		);
		expect(getByDisplayValue('test value')).toBeInTheDocument();
	});

	it('calls onChange successfully', async () => {
		const value = 'user123';
		const user = userEvent.setup();
		const { mockOnChange, getByPlaceholderText } =
			renderControlledComponent(INITIAL_VALUE);

		const input = getByPlaceholderText('Search Icons');

		await user.clear(input);
		await user.type(input, value);

		expect(mockOnChange).toHaveBeenCalledWith(
			expect.objectContaining({
				target: expect.objectContaining({
					value,
				}),
			}),
		);
	});
});
