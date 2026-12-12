import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import PushFold from './PushFold.svelte';

test('defaults to Heads-up and mounts Three-way lazily', async () => {
	render(PushFold);

	await expect
		.element(page.getByRole('tab', { name: 'Heads-up' }))
		.toHaveAttribute('aria-selected', 'true');
	await expect
		.element(page.getByRole('tab', { name: 'Three-way' }))
		.toHaveAttribute('aria-selected', 'false');

	await expect.element(page.getByRole('tabpanel', { name: 'Heads-up' })).toBeVisible();
	// Three-way panel should not be mounted until the user selects its tab.
	await expect.element(page.getByText('BU stack (BB):')).not.toBeInTheDocument();
});

test('switches between Heads-up and Three-way tabs and preserves state', async () => {
	render(PushFold);

	const headsupPanel = page.getByRole('tabpanel', { name: 'Heads-up', includeHidden: true });
	const stackInput = headsupPanel.getByRole('spinbutton').first();
	await stackInput.fill('8');

	await page.getByRole('tab', { name: 'Three-way' }).click();

	await expect
		.element(page.getByRole('tab', { name: 'Three-way' }))
		.toHaveAttribute('aria-selected', 'true');
	await expect.element(page.getByRole('tabpanel', { name: 'Three-way' })).toBeVisible();
	await expect.element(headsupPanel).not.toBeVisible();
	await expect.element(page.getByText('BU stack (BB):')).toBeVisible();

	await page.getByRole('tab', { name: 'Heads-up' }).click();

	await expect.element(headsupPanel).toBeVisible();
	await expect.element(stackInput).toHaveValue(8);
});

test('supports arrow-key navigation across tabs', async () => {
	render(PushFold);

	const headsupTab = page.getByRole('tab', { name: 'Heads-up' });
	const threewayTab = page.getByRole('tab', { name: 'Three-way' });

	await headsupTab.click();
	await userEvent.keyboard('{ArrowRight}');

	await expect.element(threewayTab).toHaveAttribute('aria-selected', 'true');
	await expect.element(threewayTab).toHaveFocus();

	await userEvent.keyboard('{ArrowLeft}');

	await expect.element(headsupTab).toHaveAttribute('aria-selected', 'true');
	await expect.element(headsupTab).toHaveFocus();
});
