/**
 * Replaces `ResizeObserver` with a no-op mock.
 *
 * @returns Nothing.
 */
export const setupGlobalResizeObserver = (): void => {
	global.ResizeObserver = vi.fn().mockImplementation(() => ({
		disconnect: vi.fn(),
		observe: vi.fn(),
		unobserve: vi.fn(),
	}));
};

/**
 * Replaces `matchMedia` with a mock whose queries never match.
 *
 * @returns Nothing.
 */
export const setupGlobalMatchMedia = (): void => {
	global.matchMedia = vi.fn().mockImplementation((query) => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: vi.fn(),
		removeListener: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn(),
	}));
};
