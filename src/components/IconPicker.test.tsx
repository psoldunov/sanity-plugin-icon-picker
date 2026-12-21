import userEvent from '@testing-library/user-event';
import type React from 'react';
import { StrictMode } from 'react';
import type { ObjectInputProps } from 'sanity';
import { set, setIfMissing, unset } from 'sanity';
import { setupGlobalMatchMedia } from '../../test/mocks/globals';
import { render, screen } from '../../test/utils';
import type { IconObject } from '../types';
import IconPicker from './IconPicker';

const glyph = vi.hoisted(() => ({ loadSvg: vi.fn<() => Promise<string>>() }));

/**
 * Makes the lazy icon's loader return a promise the test settles by hand.
 *
 * @returns Functions that resolve or reject that loader.
 */
const deferLoader = () => {
	let resolve: (markup: string) => void = () => undefined;
	let reject: (error: Error) => void = () => undefined;
	glyph.loadSvg.mockReturnValueOnce(
		new Promise<string>((done, fail) => {
			resolve = done;
			reject = fail;
		}),
	);
	return { resolve, reject };
};

vi.mock('../utils/icons', () => {
	/**
	 * Builds a catalog icon whose rendered svg is identifiable by provider.
	 *
	 * @param provider - Provider the icon belongs to.
	 * @param name - Icon name.
	 * @returns An icon object with a marker svg component.
	 */
	const makeIcon = (provider: string, name: string): IconObject => ({
		provider,
		name,
		tags: [name],
		component: () => <svg data-icon={`${provider}-${name}`} />,
	});
	const lazyIcon: IconObject = {
		provider: 'cc',
		name: 'lazy',
		tags: ['lazy'],
		loadSvg: () => glyph.loadSvg(),
		component: () => <svg data-icon='cc-lazy' />,
	};
	const rocket: IconObject = { ...makeIcon('dd', 'rocket'), tags: ['alias'] };
	const icons = [
		makeIcon('aa', 'home'),
		makeIcon('bb', 'home'),
		lazyIcon,
		rocket,
		makeIcon('dd', 'alias'),
	];
	return { getIcons: () => icons };
});

/**
 * Mounts the icon picker input with a mocked `onChange`.
 *
 * @param props - Overrides for the input props.
 * @param wrapper - Optional wrapper rendered inside the providers.
 * @returns The mocked `onChange`, plus `rerender` (takes prop overrides) and `unmount`.
 */
const mountPicker = (
	props: Partial<ObjectInputProps> = {},
	wrapper?: React.JSXElementConstructor<{ children: React.ReactNode }>,
) => {
	const onChange = vi.fn();
	const base = {
		schemaType: { name: 'iconPicker', options: {} },
		value: undefined,
		readOnly: false,
		onChange,
	};
	/**
	 * Builds the icon picker element from the base props, the mount props and the overrides.
	 *
	 * @param overrides - Props that win over the base and mount props for this render.
	 * @returns The icon picker element for the merged props.
	 */
	const element = (overrides: Partial<ObjectInputProps>) => (
		<IconPicker
			{...({ ...base, ...props, ...overrides } as unknown as ObjectInputProps)}
		/>
	);
	const result = render(element({}), { wrapper });
	return {
		onChange,
		unmount: result.unmount,
		rerender: (overrides: Partial<ObjectInputProps>) =>
			result.rerender(element(overrides)),
	};
};

/**
 * Mounts the icon picker input with a mocked `onChange`.
 *
 * @param props - Overrides for the input props.
 * @returns The mocked `onChange` handler.
 */
const renderPicker = (props: Partial<ObjectInputProps> = {}) =>
	mountPicker(props).onChange;

const STORE_SVG = {
	schemaType: { name: 'iconPicker', options: { storeSvg: true } },
} as unknown as Partial<ObjectInputProps>;

/**
 * Finds the catalog button of an icon inside the open popup.
 *
 * @param key - `<provider>-<name>` marker of the icon.
 * @returns The button element wrapping the icon.
 */
const findIconButton = async (key: string) => {
	const svg = await waitForSvg(key);
	return svg.closest('button') as HTMLButtonElement;
};

/**
 * Waits for the catalog to finish loading and returns an icon's svg.
 *
 * @param key - `<provider>-<name>` marker of the icon.
 * @returns The svg element of that icon.
 */
const waitForSvg = async (key: string) => {
	const selector = `[role="dialog"] svg[data-icon="${key}"], dialog svg[data-icon="${key}"]`;
	return await vi.waitFor(
		() => {
			const found = document.querySelector(selector);
			if (!found) throw new Error(`icon ${key} not rendered`);
			return found;
		},
		{ timeout: 3000 },
	);
};

describe('IconPicker', () => {
	beforeAll(() => {
		setupGlobalMatchMedia();
	});

	it('stores provider and name and clears svg on first selection', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker();

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('aa-home'));

		expect(onChange).toHaveBeenCalledWith([
			setIfMissing({ _type: 'iconPicker' }),
			set('home', ['name']),
			set('aa', ['provider']),
			unset(['svg']),
		]);
	});

	it('selects an icon when the schema type has no options at all', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker({
			schemaType: { name: 'iconPicker' },
		} as unknown as Partial<ObjectInputProps>);

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('aa-home'));

		expect(onChange).toHaveBeenCalledWith([
			setIfMissing({ _type: 'iconPicker' }),
			set('home', ['name']),
			set('aa', ['provider']),
			unset(['svg']),
		]);
	});

	it('stores the svg markup when storeSvg is on', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker({
			schemaType: { name: 'iconPicker', options: { storeSvg: true } },
		} as unknown as Partial<ObjectInputProps>);

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('aa-home'));

		expect(onChange).toHaveBeenCalledWith([
			setIfMissing({ _type: 'iconPicker' }),
			set('home', ['name']),
			set('aa', ['provider']),
			set('<svg data-icon="aa-home"></svg>', ['svg']),
		]);
	});

	it('switches provider when another provider has an icon with the same name', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker({
			value: { _type: 'iconPicker', provider: 'aa', name: 'home' },
		} as Partial<ObjectInputProps>);

		await user.click(screen.getByRole('button'));
		await user.click(screen.getByText('Edit'));
		await user.click(await findIconButton('bb-home'));

		expect(onChange).toHaveBeenCalledWith([
			setIfMissing({ _type: 'iconPicker' }),
			set('home', ['name']),
			set('bb', ['provider']),
			unset(['svg']),
		]);
	});

	it('unsets the field when the selected icon is clicked', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker({
			value: { _type: 'iconPicker', provider: 'aa', name: 'home' },
		} as Partial<ObjectInputProps>);

		await user.click(screen.getByRole('button'));
		await user.click(screen.getByText('Edit'));
		await user.click(await findIconButton('aa-home'));

		expect(onChange).toHaveBeenCalledWith(unset());
	});

	it('offers Delete for a saved value that is not in the catalog', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker({
			value: { _type: 'iconPicker', provider: 'aa', name: 'gone' },
		} as Partial<ObjectInputProps>);

		expect(screen.queryByText('Add icon')).not.toBeInTheDocument();
		await user.click(screen.getByRole('button'));
		await user.click(screen.getByText('Delete'));

		expect(onChange).toHaveBeenCalledWith(unset());
	});

	const LAZY_SVG = '<svg data-icon="cc-lazy"><path d="M0 0"></path></svg>';
	const lazyValue = [
		setIfMissing({ _type: 'iconPicker' }),
		set('lazy', ['name']),
		set('cc', ['provider']),
	];

	it('stores the loaded glyph when a lazy icon is clicked before it loads', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const onChange = renderPicker({
			schemaType: { name: 'iconPicker', options: { storeSvg: true } },
		} as unknown as Partial<ObjectInputProps>);

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		loader.resolve(LAZY_SVG);

		await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
		expect(onChange).toHaveBeenCalledWith([
			...lazyValue,
			set(LAZY_SVG, ['svg']),
		]);
	});

	it('drops a pending lazy pick when another icon is picked meanwhile', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const onChange = renderPicker({
			schemaType: { name: 'iconPicker', options: { storeSvg: true } },
		} as unknown as Partial<ObjectInputProps>);

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		await user.click(await findIconButton('aa-home'));
		loader.resolve(LAZY_SVG);
		await new Promise((done) => setTimeout(done, 50));

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith([
			setIfMissing({ _type: 'iconPicker' }),
			set('home', ['name']),
			set('aa', ['provider']),
			set('<svg data-icon="aa-home"></svg>', ['svg']),
		]);
	});

	it('still stores the glyph when the popup closes while a lazy icon loads', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const onChange = renderPicker({
			schemaType: { name: 'iconPicker', options: { storeSvg: true } },
		} as unknown as Partial<ObjectInputProps>);

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		await user.keyboard('{Escape}');
		await vi.waitFor(() =>
			expect(document.querySelector('dialog, [role="dialog"]')).toBeNull(),
		);
		loader.resolve(LAZY_SVG);

		await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
		expect(onChange).toHaveBeenCalledWith([
			...lazyValue,
			set(LAZY_SVG, ['svg']),
		]);
	});

	it('stores the icon without svg and warns when the loader rejects', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const onChange = renderPicker({
			schemaType: { name: 'iconPicker', options: { storeSvg: true } },
		} as unknown as Partial<ObjectInputProps>);

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		loader.reject(new Error('chunk failed'));

		await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
		expect(onChange).toHaveBeenCalledWith([...lazyValue, unset(['svg'])]);
		expect(
			await screen.findByText('Saved without inline SVG'),
		).toBeInTheDocument();
	});

	/**
	 * Lets pending promise callbacks run before the test asserts a negative.
	 *
	 * @returns A promise that resolves after a short delay.
	 */
	const settle = () => new Promise((done) => setTimeout(done, 50));

	it('never commits a pending lazy pick after Delete', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const value = { _type: 'iconPicker', provider: 'aa', name: 'home' };
		const onChange = renderPicker({ ...STORE_SVG, value });

		await user.click(screen.getByRole('button'));
		await user.click(screen.getByText('Edit'));
		await user.click(await findIconButton('cc-lazy'));
		await user.keyboard('{Escape}');
		await vi.waitFor(() =>
			expect(document.querySelector('dialog, [role="dialog"]')).toBeNull(),
		);
		await user.click(screen.getByRole('button'));
		await user.click(screen.getByText('Delete'));
		loader.resolve(LAZY_SVG);
		await settle();

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledWith(unset());
	});

	it('never commits a resolving lazy pick after the field turns read-only', async () => {
		const user = userEvent.setup();
		const resolving = deferLoader();
		const picker = mountPicker(STORE_SVG);
		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		picker.rerender({ readOnly: true });
		resolving.resolve(LAZY_SVG);
		await settle();
		expect(picker.onChange).not.toHaveBeenCalled();
	});

	it('neither commits nor toasts when a rejecting load ends read-only', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const picker = mountPicker(STORE_SVG);
		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		picker.rerender({ readOnly: true });
		loader.reject(new Error('chunk failed'));
		await settle();

		expect(picker.onChange).not.toHaveBeenCalled();
		expect(screen.queryByText('Saved without inline SVG')).toBeNull();
	});

	it('never commits a pending lazy pick after unmount', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const picker = mountPicker(STORE_SVG);
		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		picker.unmount();
		loader.resolve(LAZY_SVG);
		await settle();

		expect(picker.onChange).not.toHaveBeenCalled();
	});

	it('still commits a lazy pick under StrictMode', async () => {
		const user = userEvent.setup();
		const loader = deferLoader();
		const picker = mountPicker(STORE_SVG, StrictMode);
		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		loader.resolve(LAZY_SVG);

		await vi.waitFor(() => expect(picker.onChange).toHaveBeenCalled());
		expect(picker.onChange).toHaveBeenCalledWith([
			...lazyValue,
			set(LAZY_SVG, ['svg']),
		]);
	});

	it('selects the icon named like the stored value before one that only has it as a tag', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker({
			value: { _type: 'iconPicker', provider: 'dd', name: 'alias' },
		} as Partial<ObjectInputProps>);

		await user.click(screen.getByRole('button'));
		await user.click(screen.getByText('Edit'));
		await user.click(await findIconButton('dd-alias'));

		expect(onChange).toHaveBeenCalledWith(unset());
	});
});
