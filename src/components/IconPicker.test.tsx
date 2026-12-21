import userEvent from '@testing-library/user-event';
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
 * @returns The mocked `onChange` handler.
 */
const renderPicker = (props: Partial<ObjectInputProps> = {}) => {
	const onChange = vi.fn();
	render(
		<IconPicker
			{...({
				schemaType: { name: 'iconPicker', options: {} },
				value: undefined,
				readOnly: false,
				onChange,
				...props,
			} as unknown as ObjectInputProps)}
		/>,
	);
	return onChange;
};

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
