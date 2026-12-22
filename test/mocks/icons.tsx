import { FaBeer } from 'react-icons/fa';
import type { IconObject } from '../../src/types';

type MockIcon = Partial<IconObject>;

/**
 * Builds a test icon with sensible defaults.
 *
 * @param icon - Fields that override the defaults.
 * @returns An icon object.
 */
export const createMockIcon = (icon: MockIcon = {}) => ({
	provider: 'te',
	name: 'Test',
	component: () => <FaBeer />,
	tags: ['FaBeer', 'beer'],
	...icon,
});

/**
 * Builds several test icons with distinct names (`Test0`, `Test1`, …).
 *
 * @param numberOfIcons - How many icons to build.
 * @param icon - Fields that override the defaults on every icon.
 * @returns The icon objects, each with a unique name unless `icon` sets one.
 */
export const createMockIconArray = (
	numberOfIcons: number,
	icon: MockIcon = {},
) =>
	Array.from({ length: numberOfIcons }, (_, index) =>
		createMockIcon({ name: `Test${index}`, ...icon }),
	);
