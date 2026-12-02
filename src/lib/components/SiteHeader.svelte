<script lang="ts">
	import { page } from '$app/state';
	import BrandMark from './BrandMark.svelte';

	const NAV_ITEMS = [
		{ href: '/', label: 'Overview' },
		{ href: '/architecture', label: 'Architecture' },
		{ href: '/lab', label: 'AI Lab' },
		{ href: '/run', label: 'Run Locally' }
	] as const;

	let mobileOpen = $state(false);

	function isActive(href: string): boolean {
		const path = page.url.pathname;
		if (href === '/') return path === '/';
		return path === href || path.startsWith(`${href}/`);
	}
</script>

<header class="sticky top-0 z-40 border-b border-outline-variant bg-background/90 backdrop-blur-md">
	<div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
		<a
			href="/"
			class="focus-ring inline-flex items-center gap-2.5 rounded-md text-on-surface transition-opacity hover:opacity-90"
		>
			<BrandMark class="size-6 text-primary" />
			<span class="text-sm font-semibold tracking-tight" translate="no">Vynno</span>
			<span
				class="hidden rounded border border-outline-variant bg-surface-container px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant sm:inline-block"
			>
				Case Study
			</span>
		</a>

		<nav aria-label="Primary" class="hidden items-center gap-1 md:flex">
			{#each NAV_ITEMS as item (item.href)}
				{@const active = isActive(item.href)}
				<a
					href={item.href}
					aria-current={active ? 'page' : undefined}
					class="focus-ring rounded-md px-3 py-1.5 text-sm transition-colors {active
						? 'bg-surface-container-high font-medium text-on-surface'
						: 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'}"
				>
					{item.label}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-2">
			<a
				href="https://github.com/EmilM32/vynno"
				target="_blank"
				rel="noreferrer"
				aria-label="Vynno on GitHub"
				class="focus-ring press inline-flex h-8 items-center gap-2 rounded-md border border-outline-variant bg-surface-container px-2.5 font-mono text-xs text-on-surface-variant transition-colors hover:border-outline hover:bg-surface-container-high hover:text-on-surface"
			>
				<svg viewBox="0 0 16 16" class="size-3.5" fill="currentColor" aria-hidden="true">
					<path
						d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.68 7.68 0 0 1 8 4.77c.68.003 1.36.092 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"
					/>
				</svg>
				<span class="hidden sm:inline">GitHub</span>
			</a>

			<button
				type="button"
				class="focus-ring press inline-flex size-8 items-center justify-center rounded-md border border-outline-variant bg-surface-container text-on-surface-variant hover:text-on-surface md:hidden"
				aria-label="Toggle navigation"
				aria-expanded={mobileOpen}
				onclick={() => (mobileOpen = !mobileOpen)}
			>
				<svg viewBox="0 0 16 16" class="size-4" fill="currentColor" aria-hidden="true">
					{#if mobileOpen}
						<path
							d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"
						/>
					{:else}
						<path d="M1 3.25h14v1.5H1zm0 4h14v1.5H1zm0 4h14v1.5H1z" />
					{/if}
				</svg>
			</button>
		</div>
	</div>

	{#if mobileOpen}
		<nav
			aria-label="Mobile"
			class="border-t border-outline-variant bg-surface-container-low px-4 py-3 md:hidden"
		>
			<div class="flex flex-col gap-1">
				{#each NAV_ITEMS as item (item.href)}
					{@const active = isActive(item.href)}
					<a
						href={item.href}
						onclick={() => (mobileOpen = false)}
						aria-current={active ? 'page' : undefined}
						class="focus-ring rounded-md px-3 py-2 text-sm {active
							? 'bg-surface-container-high font-medium text-on-surface'
							: 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'}"
					>
						{item.label}
					</a>
				{/each}
			</div>
		</nav>
	{/if}
</header>
