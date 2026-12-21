import { Box, Dialog } from '@sanity/ui';
import type { ReactNode } from 'react';

interface IPopup {
	onClose: () => void;
	children: ReactNode;
	isOpen: boolean;
}

/**
 * Dialog that holds the icon search.
 *
 * @param props - Component props.
 * @param props.onClose - Called when the editor closes the dialog.
 * @param props.children - Dialog content.
 * @param props.isOpen - Whether the dialog is shown.
 * @returns The dialog, or `null` while closed.
 */
const Popup = ({ onClose, children, isOpen }: IPopup) => {
	if (!isOpen) return null;
	return (
		<Dialog
			header='Icon Picker'
			id='icon-popup'
			onClose={onClose}
			zOffset={1000}
			width={1}
		>
			<Box padding={4}>{children}</Box>
		</Dialog>
	);
};

export default Popup;
