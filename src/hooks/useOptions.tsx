import type { ReactNode } from 'react';
import { createContext, useContext, useState } from 'react';
import type { IconPickerOptions } from '../types';

const OptionsContext = createContext<IconPickerOptions | undefined>(undefined);

interface OptionsProviderProps {
	options?: IconPickerOptions;
	children: ReactNode;
}

/**
 * Shares the picker options with the components below it.
 *
 * @param props - Component props.
 * @param props.options - Options to share; captured on first render.
 * @param props.children - Tree that reads the options.
 * @returns The context provider.
 */
export const OptionsProvider = ({
	options = {},
	children,
}: OptionsProviderProps) => {
	const [value] = useState<IconPickerOptions>(options);

	return (
		<OptionsContext.Provider value={value}>{children}</OptionsContext.Provider>
	);
};

/**
 * Reads the shared picker options.
 *
 * @returns The options from the nearest `OptionsProvider`.
 * @throws When used outside an `OptionsProvider`.
 */
export const useOptions = (): IconPickerOptions => {
	const context = useContext(OptionsContext);
	if (context === undefined) {
		throw new Error('useOptions must be used within a OptionsProvider');
	}
	return context;
};
