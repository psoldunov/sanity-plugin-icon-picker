import type React from 'react';
import type { ReactElement } from 'react';
import { createContext, useContext, useState } from 'react';
import { ALL_CONFIGURATIONS_PROVIDER } from '../../constants/config';

interface ITabsContext {
	selectedTabId: string;
	setSelectedTabId: React.Dispatch<React.SetStateAction<string>>;
}

const TabsContext = createContext<ITabsContext | undefined>(undefined);

/**
 * Holds the selected tab id for the tabs below it.
 *
 * @param props - Component props.
 * @param props.children - Tree that reads the selected tab.
 * @returns The context provider.
 */
export const TabsProvider = ({ children }: { children: ReactElement }) => {
	const [selectedTabId, setSelectedTabId] = useState<string>(
		ALL_CONFIGURATIONS_PROVIDER,
	);

	return (
		<TabsContext.Provider value={{ selectedTabId, setSelectedTabId }}>
			{children}
		</TabsContext.Provider>
	);
};

/**
 * Reads the selected tab and its setter.
 *
 * @returns The tabs context.
 * @throws When used outside a `TabsProvider`.
 */
export const useTabs = (): ITabsContext => {
	const context = useContext(TabsContext);
	if (context === undefined) {
		throw new Error('useTabs must be used within a TabsProvider');
	}
	return context;
};
