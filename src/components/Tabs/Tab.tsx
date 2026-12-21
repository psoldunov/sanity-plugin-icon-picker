import { Tab as SanityTab } from '@sanity/ui';
import { useOptions } from '../../hooks/useOptions';
import { configurationTitleFromProvider } from '../../utils/helpers';
import { useTabs } from './useTabs';

interface TabProps {
	provider: string;
}
/**
 * Tab button for one provider.
 *
 * @param props - Component props.
 * @param props.provider - Provider the tab selects.
 * @returns The tab, titled after the provider.
 */
export const Tab = ({ provider }: TabProps) => {
	const options = useOptions();
	const { selectedTabId, setSelectedTabId } = useTabs();

	const handleClick = (id: string) => setSelectedTabId(id);

	const title = configurationTitleFromProvider(provider, options);

	return (
		<SanityTab
			aria-controls={`${provider}-panel`}
			id={`${provider}-tab`}
			label={`${title}`}
			onClick={() => handleClick(provider)}
			selected={selectedTabId === provider}
		/>
	);
};
