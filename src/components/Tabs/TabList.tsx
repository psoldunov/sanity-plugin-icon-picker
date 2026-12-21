import { TabList as SanityTabList } from '@sanity/ui';
import { Tab } from './Tab';

/**
 * Row of provider tabs.
 *
 * @param props - Component props.
 * @param props.providers - Providers to show a tab for, in order.
 * @returns The tab list.
 */
export const TabList = ({ providers }: { providers: string[] }) => {
	return (
		<SanityTabList gap={1}>
			{[...providers].map((provider) => (
				<Tab key={provider} provider={provider} />
			))}
		</SanityTabList>
	);
};
