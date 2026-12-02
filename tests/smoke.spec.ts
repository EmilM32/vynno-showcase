import { expect, test } from '@playwright/test';

test.describe('Vynno Showcase v2', () => {
	test('renders all four routes without errors', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (err) => errors.push(err.message));

		await page.goto('/');
		await expect(page.getByRole('heading', { level: 1, name: 'Where the hours went.' })).toBeVisible();

		await page.getByRole('link', { name: 'Architecture', exact: true }).first().click();
		await expect(page).toHaveURL(/\/architecture$/);
		await expect(
			page.getByRole('heading', { level: 1, name: 'Two repositories. One contract. One machine.' })
		).toBeVisible();

		await page.getByRole('link', { name: 'AI Lab', exact: true }).first().click();
		await expect(page).toHaveURL(/\/lab$/);
		await expect(
			page.getByRole('heading', { level: 1, name: 'Write it down, then let the agent build.' })
		).toBeVisible();

		await page.getByRole('link', { name: 'Run Locally', exact: true }).first().click();
		await expect(page).toHaveURL(/\/run$/);
		await expect(
			page.getByRole('heading', { level: 1, name: 'Run Vynno on your own machine.' })
		).toBeVisible();

		expect(errors).toEqual([]);
	});

	test('run page switches between local production and dev playground modes', async ({ page }) => {
		await page.goto('/run');

		await expect(page.getByText('cp .env.production.example .env.production')).toBeVisible();
		await expect(page.getByRole('link', { name: /Download \.\/vynno script/i })).toHaveAttribute(
			'href',
			'/scripts/vynno'
		);

		await page.getByRole('tab', { name: 'Dev Playground' }).click();
		const devPanel = page.getByRole('tabpanel', { name: 'Dev Playground' });
		await expect(devPanel).toBeVisible();
		await expect(devPanel.getByText('npm run dev')).toBeVisible();
	});

	test('interactive hero timer stops, logs a session, and allows project switching', async ({
		page
	}) => {
		await page.goto('/');

		const stopButton = page.getByRole('button', { name: /Stop & log/i });
		await expect(stopButton).toBeVisible();
		await stopButton.click();

		await expect(page.getByRole('button', { name: /Start focus/i })).toBeVisible();
		await expect(page.getByText('2 entries')).toBeVisible();

		const apiProjectBtn = page.getByRole('button', { name: 'API Contract' });
		await apiProjectBtn.click();
		await expect(apiProjectBtn).toHaveAttribute('aria-pressed', 'true');
		await expect(page.getByLabel('Session note')).toHaveValue(/vynno-api/);
	});

	test('guardrails tabs switch content', async ({ page }) => {
		await page.goto('/');

		await page.getByRole('tab', { name: 'Contract Drift' }).click();
		await expect(page.getByText('contract seam verified (0 diffs)')).toBeVisible();

		await page.getByRole('tab', { name: 'Domain Invariants' }).click();
		await expect(page.getByText('TestStartSession_RejectsConcurrentActiveSession')).toBeVisible();
	});
});
