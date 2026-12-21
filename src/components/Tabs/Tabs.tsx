import { Box, Container } from '@sanity/ui';
import type { ReactNode } from 'react';
import { TabsProvider } from './useTabs';

/**
 * Container that shares the selected tab with its tab list and panels.
 *
 * @param props - Component props.
 * @param props.children - A `TabList` and its `TabPanel`s.
 * @returns The tabs layout inside a tabs provider.
 */
export const Tabs = ({ children }: { children: ReactNode }) => {
	return (
		<TabsProvider>
			<Container>
				<Box marginTop={4}>{children}</Box>
			</Container>
		</TabsProvider>
	);
};
