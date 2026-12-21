import type { ReactElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

/**
 * Renders a React element off-DOM and returns its markup.
 *
 * @param element - Element to render; it must not suspend.
 * @returns The `innerHTML` of the detached container the element rendered into.
 */
export const renderToMarkup = (element: ReactElement): string => {
	const container = document.createElement('div');
	const root = createRoot(container);
	try {
		flushSync(() => root.render(element));
		return container.innerHTML;
	} finally {
		root.unmount();
	}
};
