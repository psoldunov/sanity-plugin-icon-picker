import { AddIcon } from '@sanity/icons/Add';
import { Button } from '@sanity/ui';
import { MenuButton, MenuItem, Menu as SanityMenu } from '@sanity/ui/menu';
import { useId } from 'react';
import type { IconObject } from '../types';

export enum Action {
	open = 'open',
	delete = 'delete',
}

export type MenuClickCallback = (action: Action) => void;

interface MenuProps {
	onClick: MenuClickCallback;
	selected: IconObject | null;
	readOnly?: boolean | undefined;
}

/**
 * Shows the "Add icon" button, or the selected icon with an Edit/Delete menu.
 *
 * @param props - Component props.
 * @param props.onClick - Called with the chosen action.
 * @param props.selected - Icon stored in the field, or `null` when empty.
 * @param props.readOnly - Disables the buttons when true.
 * @returns The picker's trigger.
 */
const Menu = ({ onClick, selected, readOnly }: MenuProps) => {
	const id = useId();

	if (!selected) {
		return (
			<Button
				disabled={readOnly}
				icon={AddIcon}
				fontSize={[1, 1, 2]}
				mode='ghost'
				padding={[2, 2, 3]}
				tone='default'
				text={'Add icon'}
				onClick={() => onClick(Action.open)}
			/>
		);
	}

	return (
		<MenuButton
			button={
				<Button
					disabled={readOnly}
					mode='ghost'
					padding={[2, 2, 3]}
					tone='default'
					text={<selected.component />}
				/>
			}
			id={id}
			menu={
				<SanityMenu>
					<MenuItem text='Edit' onClick={() => onClick(Action.open)} />
					<MenuItem text='Delete' onClick={() => onClick(Action.delete)} />
				</SanityMenu>
			}
			popover={{ placement: 'bottom' }}
		/>
	);
};

export default Menu;
