import { ThemeProvider } from '@sanity/ui';
import { buildTheme } from '@sanity/ui/theme';
import { ToastProvider } from '@sanity/ui/toast';
import type { RenderOptions, RenderResult } from '@testing-library/react';
import { render } from '@testing-library/react';
import type React from 'react';
import type { ReactElement } from 'react';

interface AllProvidersProps {
	children: React.ReactNode;
	innerWrapper?: React.JSXElementConstructor<{
		children: React.ReactNode;
	}>;
}

const theme = buildTheme();

/**
 * Wraps test UI in the Sanity theme, a toast provider and an optional inner wrapper.
 *
 * @param props - Component props.
 * @param props.children - UI under test.
 * @param props.innerWrapper - Extra wrapper rendered inside the theme.
 * @returns The wrapped UI.
 */
const AllProviders = ({ children, innerWrapper }: AllProvidersProps) => {
	const InnerWrapper = innerWrapper;

	if (InnerWrapper)
		return (
			<ThemeProvider theme={theme}>
				<ToastProvider>
					<InnerWrapper>{children}</InnerWrapper>
				</ToastProvider>
			</ThemeProvider>
		);
	return (
		<ThemeProvider theme={theme}>
			<ToastProvider>{children}</ToastProvider>
		</ThemeProvider>
	);
};

/**
 * Renders UI inside the Sanity theme.
 *
 * @param ui - Element to render.
 * @param options - Testing Library render options; `wrapper` goes inside the theme.
 * @returns The Testing Library render result.
 */
const customRender = (
	ui: ReactElement,
	options: RenderOptions = {},
): RenderResult => {
	const { wrapper, ...rest } = options;
	return render(ui, {
		wrapper: (props) => <AllProviders {...props} innerWrapper={wrapper} />,
		...rest,
	});
};

export * from '@testing-library/react';
export { customRender as render };
