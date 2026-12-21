/** Delay between two checks for a rendered glyph. */
const GLYPH_POLL_MS = 20;

/** Longest time to wait for a lazy icon to render its glyph. */
const GLYPH_TIMEOUT_MS = 1000;

/**
 * Waits for a lazy icon to render, then reads its svg markup.
 *
 * @remarks
 * A lazy icon shows an empty `<svg>` until its module has loaded and React has
 * re-rendered, so awaiting the loader alone is not enough; the svg is polled
 * until it has child elements.
 *
 * @param load - The icon's loader; a rejection is treated as "no glyph".
 * @param ele - Element that holds the rendered icon.
 * @returns The svg's `outerHTML`, or undefined when no glyph appeared in time.
 */
export async function readLoadedSvg(
	load: () => Promise<unknown>,
	ele: HTMLElement,
): Promise<string | undefined> {
	try {
		await load();
	} catch {
		return undefined;
	}

	const deadline = Date.now() + GLYPH_TIMEOUT_MS;
	for (;;) {
		const svg = ele.querySelector('svg');
		if (svg?.firstElementChild) return svg.outerHTML;
		if (Date.now() >= deadline) return undefined;
		await new Promise((done) => setTimeout(done, GLYPH_POLL_MS));
	}
}
