import { Box, Card, Heading, TabPanel as SanityTabPanel } from '@sanity/ui';
import type { ReactElement } from 'react';
import { useOptions } from '../../hooks/useOptions';
import { configurationTitleFromProvider } from '../../utils/helpers';
import { useTabs } from './useTabs';

interface TabPanelProps {
	provider: string;
	children: ReactElement;
}

/**
 * Panel for one provider's tab; its children render only while the tab is selected.
 *
 * @param props - Component props.
 * @param props.provider - Provider the panel belongs to.
 * @param props.children - Content shown while the tab is selected.
 * @returns The panel, hidden unless its tab is selected.
 */
export const TabPanel = ({ provider, children }: TabPanelProps) => {
	const options = useOptions();
	const { selectedTabId } = useTabs();
	const title = configurationTitleFromProvider(provider, options);
	const isSelected = selectedTabId === provider;

	return (
		<SanityTabPanel
			key={provider}
			aria-labelledby={`${provider}-tab`}
			hidden={!isSelected}
			id={`${provider}-panel`}
		>
			<Card marginTop={2} padding={4} radius={2}>
				<Heading>{title}</Heading>
				<Box marginTop={4}>{isSelected && children}</Box>
			</Card>
		</SanityTabPanel>
	);
};
