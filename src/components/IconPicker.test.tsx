import userEvent from '@testing-library/user-event';
import { lazy, Suspense } from 'react';
import type { ObjectInputProps } from 'sanity';
import { set, setIfMissing, unset } from 'sanity';
import { setupGlobalMatchMedia } from '../../test/mocks/globals';
import { render, screen } from '../../test/utils';
import type { IconObject } from '../types';
import IconPicker from './IconPicker';

const glyph = vi.hoisted(() => {
	let resolve: (module: unknown) => void = () => undefined;
	const loaded = new Promise<unknown>((done) => {
		resolve = done;
	});
	return { loaded, resolve };
});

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
	const Glyph = lazy(async () => {
		await glyph.loaded;
		return {
			default: () => (
				// biome-ignore lint/a11y/noSvgWithoutTitle: test glyph, markup is asserted verbatim
				<svg data-icon='cc-lazy'>
					<path d='M0 0' />
				</svg>
			),
		};
	});
	const lazyIcon: IconObject = {
		provider: 'cc',
		name: 'lazy',
		tags: ['lazy'],
		load: () => glyph.loaded,
		component: () => (
			<Suspense fallback={<svg data-icon='cc-lazy' />}>
				<Glyph />
			</Suspense>
		),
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

	it('stores the loaded glyph when a lazy icon is clicked before it loads', async () => {
		const user = userEvent.setup();
		const onChange = renderPicker({
			schemaType: { name: 'iconPicker', options: { storeSvg: true } },
		} as unknown as Partial<ObjectInputProps>);

		await user.click(screen.getByText('Add icon'));
		await user.click(await findIconButton('cc-lazy'));
		glyph.resolve({});

		await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
		expect(onChange).toHaveBeenCalledWith([
			setIfMissing({ _type: 'iconPicker' }),
			set('lazy', ['name']),
			set('cc', ['provider']),
			set('<svg data-icon="cc-lazy"><path d="M0 0"></path></svg>', ['svg']),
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
