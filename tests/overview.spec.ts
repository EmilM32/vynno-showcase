import { expect, test } from '@playwright/test';

test('both days show 4h 18m with different session lengths', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const hero = page.getByRole('region', { name: 'Where the hours went.' });

	for (const [name, sessions, longest] of [
		['Monday', 3, '1h 48m'],
		['Tuesday', 12, '30m']
	] as const) {
		const button = hero.getByRole('button', { name });
		await button.press('Enter');
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		await expect(hero).toContainText('4h18m');
		await expect(hero).toContainText(sessions + ' sessions');
		await expect(hero).toContainText('Longest ' + longest);

		const timeline = hero.getByRole('img', { name: new RegExp(name + ' sessions') });
		const strokes = timeline.locator('rect');
		await expect(strokes).toHaveCount(86);
		const positions = await strokes.evaluateAll((marks) =>
			marks.map((mark) => mark.getBoundingClientRect().left)
		);
		expect(new Set(positions).size).toBe(86);
		expect(await timeline.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
	}
});

test('each product view opens the same image at full size', async ({ page }) => {
	await page.goto('/');
	const gallery = page.getByRole('region', { name: 'Inside Vynno' });

	for (const [name, file] of Object.entries({
		Timer: 'timer',
		Insights: 'insights',
		Logs: 'logs-grouped',
		Projects: 'projects'
	})) {
		const button = gallery.getByRole('button', { name });
		await button.click();
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		const link = gallery.getByRole('link', { name: 'Open full-size ' + name });
		const path = '/images/screens/' + file + '.webp';
		await expect(link).toHaveAttribute('href', path);
		await expect(link.locator('img')).toHaveAttribute('src', path);
		await expect(link.locator('img')).toHaveJSProperty('naturalWidth', 1440);
	}
});

test('the request walkthrough explains both starts without changing the live demo', async ({
	page
}) => {
	await page.goto('/');
	const flow = page.getByRole('region', { name: 'One clock at a time' });
	await expect(flow.getByRole('status')).toContainText('201 Created');
	await flow.getByRole('button', { name: 'Second start' }).click();
	await expect(flow.getByRole('status')).toContainText('409 Conflict');
	await expect(flow.getByText('No new row.')).toBeVisible();
	await expect(page.getByRole('timer', { name: 'Active session duration' })).toBeVisible();
	await flow.getByRole('button', { name: 'First start' }).click();
	await expect(flow.getByRole('status')).toContainText('201 Created');
});

test('narrow layouts keep all four pages within the viewport', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 720 });
	for (const path of ['/', '/architecture', '/lab', '/run']) {
		await page.goto(path);
		await page.evaluate(() => document.fonts.ready);
		const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(await overflow(), path).toBe(0);
		if (path === '/') await expect(page.getByRole('button', { name: 'Tuesday' })).toBeInViewport();
		if (path === '/run') {
			await page.getByRole('tab', { name: 'Local Production (HTTPS)' }).press('End');
			await expect(page.getByRole('tabpanel', { name: 'Dev Playground' })).toBeVisible();
			expect(await overflow()).toBe(0);
		}
	}
});
