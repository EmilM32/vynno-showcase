<script lang="ts">
	import { page } from '$app/state';
	import BrandMark from './BrandMark.svelte';

	const links = [
		{ href: '/architecture', label: 'Architecture' },
		{ href: '/lab', label: 'AI Lab' },
		{ href: '/run', label: 'Run Locally' }
	];
</script>

<header class="sticky top-0 z-40 bg-background/95 backdrop-blur-md">
	<div class="mx-auto max-w-6xl px-4 sm:px-6">
		<div
			class="flex h-16 items-center justify-between gap-2 border-b border-outline-variant/60 md:h-20"
		>
			<a
				href="/"
				aria-label="Vynno overview"
				aria-current={page.url.pathname === '/' ? 'page' : undefined}
				class="focus-ring -ml-1 inline-flex min-h-11 items-center gap-1 text-[1.05rem] font-semibold tracking-[-0.05em] sm:gap-1.5 sm:text-[1.35rem]"
			>
				<BrandMark class="size-6 text-primary sm:size-8" />
				<span translate="no">Vynno</span>
			</a>

			<nav
				aria-label="Primary"
				class="flex items-center gap-[clamp(0.5rem,3vw,2.25rem)] text-xs font-medium tracking-tight text-on-surface-variant sm:text-[0.9375rem]"
			>
				{#each links as item (item.href)}
					<a
						href={item.href}
						aria-current={page.url.pathname === item.href ? 'page' : undefined}
						class="focus-ring inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap hover:text-on-surface aria-[current=page]:text-primary"
					>
						{item.label}
					</a>
				{/each}
				<a
					href="https://github.com/EmilM32/vynno"
					target="_blank"
					rel="noreferrer"
					aria-label="Vynno on GitHub"
					class="focus-ring hidden min-h-11 items-center gap-2 hover:text-on-surface sm:inline-flex"
				>
					<svg viewBox="0 0 16 16" class="size-4" fill="currentColor" aria-hidden="true">
						<path
							d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.68 7.68 0 0 1 8 4.77c.68.003 1.36.092 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"
						/>
					</svg>
					GitHub
				</a>
			</nav>
		</div>
	</div>
</header>
