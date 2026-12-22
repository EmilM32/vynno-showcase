import { expect, test } from '@playwright/test';

test('copies the selected mode and a guide URL on the current origin', async ({ context, page }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/run');

	for (const mode of ['Local Production (HTTPS)', 'Dev Playground']) {
		await page.getByRole('tab', { name: mode }).click();
		await page.getByRole('button', { name: 'Copy prompt' }).click();
		await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();

		const prompt = await page.evaluate(() => navigator.clipboard.readText());
		expect(prompt).toContain(mode);
		expect(prompt).toContain(new URL('/setup.md', page.url()).href);
		expect(prompt).toContain('Ask before');
	}
});

test('clipboard denial leaves a selectable prompt that resets with the mode', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 720 });
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText: () => Promise.reject(new Error('Permission denied')) }
		});
	});
	await page.goto('/run');
	const copy = page.getByRole('button', { name: 'Copy prompt' });
	const fallback = page.getByRole('textbox', { name: 'Setup prompt' });
	await copy.click();
	await expect(fallback).toHaveValue(/Local Production/);
	await page.getByRole('tab', { name: 'Local Production (HTTPS)' }).press('ArrowRight');
	await expect(fallback).toHaveCount(0);
	await copy.click();
	await expect(fallback).toHaveValue(/Dev Playground/);
	await expect(fallback).toHaveAttribute('readonly', '');
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the Markdown guide covers both walkthroughs and keeps seeding out of start commands', async ({
	page,
	request
}) => {
	await page.goto('/run');
	await expect(page.getByRole('link', { name: 'setup.md' })).toHaveAttribute('href', '/setup.md');
	const response = await request.get('/setup.md');
	expect(response.ok()).toBe(true);
	expect(response.headers()['content-type']).toContain('text/markdown');
	const guide = await response.text();
	expect(guide).toContain('erases existing playground data');
	expect(guide).toContain('explicit confirmation');
	expect(guide).toContain('/healthz');
	expect(guide).toContain('/readyz');

	for (const mode of ['Local Production (HTTPS)', 'Dev Playground']) {
		await page.getByRole('tab', { name: mode }).click();
		const panel = page.getByRole('tabpanel', { name: mode });
		const blocks = await panel.locator('pre code').allTextContents();
		expect(blocks.length).toBeGreaterThan(0);
		const section = guide.split(`## ${mode}\n`)[1].split('\n## ')[0];
		for (const block of blocks) {
			expect(block).not.toContain('./scripts/seed');
			for (const line of block.split('\n')) expect(guide).toContain(line);
		}
		expect(section).toContain(mode === 'Dev Playground' ? './scripts/dev' : './scripts/start');
	}
});
