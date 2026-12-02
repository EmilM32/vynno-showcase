<script lang="ts">
	import HeroWorkbench from '$lib/components/HeroWorkbench.svelte';
	import GuardrailsPanel from '$lib/components/GuardrailsPanel.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const PRODUCT_CARDS = [
		{
			route: '/timer',
			title: 'One clock at a time',
			note: 'Start, stop, tag a project. The Go API refuses a second active session until you stop the first.',
			image: '/images/screens/timer.webp',
			alt: 'Vynno active timer view with project tag and daily progress bar'
		},
		{
			route: '/insights',
			title: 'A week you can read',
			note: 'Sessions placed directly on the clock — spot fragmentation, deep blocks, and daily rhythm at a glance.',
			image: '/images/screens/insights.webp',
			alt: 'Vynno weekly insights timeline showing focus blocks across hours and days'
		},
		{
			route: '/logs',
			title: 'Dense, auditable history',
			note: 'Grouped by day with fast inline edits and keyboard navigation. Tabular JetBrains Mono keeps totals aligned.',
			image: '/images/screens/logs-grouped.webp',
			alt: 'Vynno grouped activity logs screen with tabular durations'
		},
		{
			route: '/projects',
			title: 'Scoped workstreams',
			note: 'Color-coded projects with totals and archive states. Single-user v1 — zero team workspace bloat.',
			image: '/images/screens/projects.webp',
			alt: 'Vynno project management view with color swatches and focus totals'
		}
	];

	const DESIGN_RULES = [
		{
			num: '01',
			title: 'Primitives own chrome',
			detail: 'Every control routes through ui/*.svelte — enforced by primitives.guard.test.ts.'
		},
		{
			num: '02',
			title: 'Semantic tokens only',
			detail: 'bg-surface-container, border-outline-variant — zero raw hexes or Tailwind palette colors.'
		},
		{
			num: '03',
			title: 'Closed type scale',
			detail: 'Inter for UI prose, JetBrains Mono with tabular-nums for every clock, duration, and delta.'
		},
		{
			num: '04',
			title: 'Bilingual by default',
			detail: 'Every user-visible string lives in Paraglide messages (EN + PL) with zero inline literals.'
		}
	];
</script>

<svelte:head>
	<title>Vynno — Where the hours went. | Engineering Case Study</title>
	<meta
		name="description"
		content="Vynno is a local-first focus timer built with SvelteKit, Go, PostgreSQL, and AI agents under explicit engineering guardrails."
	/>
	<meta property="og:title" content="Vynno — Where the hours went." />
	<meta
		property="og:description"
		content="Engineering case study & AI Lab: two repositories, one contract, 18 ADRs, and a daily-driver focus timer."
	/>
	<meta property="og:type" content="website" />
</svelte:head>

<!-- Hero: Split Stage -->
<section class="border-b border-outline-variant bg-background">
	<div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
		<div class="grid items-start gap-10 lg:grid-cols-12 lg:gap-10">
			<!-- Left: Editorial thesis + architectural spec ledger -->
			<div class="flex flex-col lg:col-span-6">
				<div
					class="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant"
				>
					<span class="inline-flex items-center gap-1.5 text-primary">
						<span class="size-1.5 rounded-full bg-primary" aria-hidden="true"></span>
						<span>{data.pulse.version}</span>
					</span>
					{#if data.pulse.live}
						<span class="rounded bg-secondary/15 px-1.5 py-0.5 text-[10px] text-secondary">ISR</span>
					{/if}
					<span aria-hidden="true">·</span>
					<span>Local-first focus timer</span>
					<span aria-hidden="true">·</span>
					<span>Case study</span>
				</div>

				<h1
					class="mt-3 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-on-surface sm:text-5xl"
				>
					Where the hours went.
				</h1>

				<p class="mt-4 max-w-[50ch] text-pretty text-base leading-relaxed text-on-surface-variant">
					A keyboard-first focus timer I run on loopback HTTPS every day — and an engineering lab
					for shipping software with AI agents without letting the UI, API contract, or domain
					rules drift.
				</p>

				<div class="mt-7 flex flex-wrap items-center gap-3">
					<a
						href="/architecture"
						class="focus-ring press touch-manipulation inline-flex min-h-[44px] items-center gap-2 rounded-md bg-primary pl-4 pr-3.5 font-mono text-sm font-medium text-on-primary transition-opacity duration-150 ease-out hover:opacity-90"
					>
						<span>Explore architecture</span>
						<span aria-hidden="true">→</span>
					</a>
					<a
						href="/lab"
						class="focus-ring press touch-manipulation inline-flex min-h-[44px] items-center gap-2 rounded-md border border-outline-variant bg-surface-container px-4 font-mono text-sm font-medium text-on-surface transition-colors duration-150 ease-out hover:border-outline hover:bg-surface-container-high"
					>
						<span>Read AI Lab</span>
					</a>
					<a
						href="https://github.com/EmilM32/vynno"
						target="_blank"
						rel="noreferrer"
						class="focus-ring touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 px-2 font-mono text-xs text-on-surface-variant underline decoration-outline-variant decoration-[1.5px] underline-offset-[0.25em] transition-colors duration-150 ease-out hover:text-on-surface hover:decoration-on-surface"
					>
						<span>GitHub</span>
						<span aria-hidden="true">↗</span>
					</a>
				</div>

				<!-- Compact engineering spec ledger -->
				<dl class="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-outline-variant pt-6">
					<div>
						<dt class="font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
							Decisions
						</dt>
						<dd class="tabular mt-1 font-mono text-sm font-medium text-on-surface">
							{data.pulse.adrCount.total} ADRs
							<span class="font-normal text-on-surface-variant">
								({data.pulse.adrCount.frontend} FE · {data.pulse.adrCount.api} API)
							</span>
						</dd>
					</div>
					<div>
						<dt class="font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
							Topology
						</dt>
						<dd class="mt-1 font-mono text-sm font-medium text-on-surface">
							2 repos <span class="font-normal text-on-surface-variant">· 1 OpenAPI contract</span>
						</dd>
					</div>
					<div>
						<dt class="font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
							Runtime
						</dt>
						<dd class="mt-1 font-mono text-sm font-medium text-on-surface">
							SvelteKit 5 <span class="font-normal text-on-surface-variant">+ Go + Postgres</span>
						</dd>
					</div>
					<div>
						<dt class="font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
							Agent Seam
						</dt>
						<dd class="mt-1 font-mono text-sm font-medium text-on-surface">
							Read-only MCP <span class="font-normal text-on-surface-variant">over local HTTPS</span>
						</dd>
					</div>
				</dl>
			</div>

			<!-- Right: Live Vynno instrument -->
			<div class="lg:col-span-6">
				<HeroWorkbench />
			</div>
		</div>
	</div>
</section>

<!-- Act I: The Product -->
<section class="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20" aria-labelledby="product-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">Act I · The Product</p>
		<h2 id="product-heading" class="text-headline-lg text-on-surface sm:text-3xl">
			Built like an IDE, not a SaaS landing page.
		</h2>
		<p class="text-body-md text-on-surface-variant">
			Dense tonal layers separated by 1px hairlines. Every screen answers one operational question
			without modal clutter or gamification.
		</p>
	</div>

	<div class="mt-8 grid gap-5 md:grid-cols-2">
		{#each PRODUCT_CARDS as card (card.route)}
			<article
				class="flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container"
			>
				<div
					class="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-4 py-2.5"
				>
					<span class="font-mono text-xs text-primary">{card.route}</span>
					<span class="font-mono text-[11px] text-on-surface-variant">vynno.localhost</span>
				</div>
				<div class="aspect-[16/10] overflow-hidden border-b border-outline-variant bg-surface-container-lowest">
					<img
						src={card.image}
						alt={card.alt}
						loading="lazy"
						class="h-full w-full object-cover object-top"
					/>
				</div>
				<div class="space-y-1.5 p-4">
					<h3 class="text-headline-md text-on-surface">{card.title}</h3>
					<p class="text-body-md text-on-surface-variant">{card.note}</p>
				</div>
			</article>
		{/each}
	</div>
</section>

<!-- Act II: Under the Hood -->
<section class="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20" aria-labelledby="arch-heading">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div class="max-w-2xl space-y-2">
			<p class="font-mono text-xs uppercase tracking-wider text-primary">Act II · Under the Hood</p>
			<h2 id="arch-heading" class="text-headline-lg text-on-surface sm:text-3xl">
				Two repositories. One contract. Closed design system.
			</h2>
			<p class="text-body-md text-on-surface-variant">
				The SvelteKit frontend owns UI, routing, and client aggregates. The Go API owns persistence,
				HttpOnly cookie auth, and every session invariant.
			</p>
		</div>
		<a
			href="/architecture"
			class="focus-ring inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:underline"
		>
			<span>Full architecture &amp; 5 diagrams</span>
			<span aria-hidden="true">→</span>
		</a>
	</div>

	<!-- Compact architecture pipeline -->
	<div
		class="mt-8 grid gap-3 rounded-lg border border-outline-variant bg-surface-container p-4 sm:grid-cols-4"
	>
		<div class="rounded-md border border-outline-variant bg-surface-container-lowest p-3.5">
			<div class="font-mono text-[11px] text-primary">01 · Edge / TLS</div>
			<div class="mt-1 text-sm font-semibold text-on-surface">Caddy Loopback</div>
			<p class="mt-1 text-xs text-on-surface-variant">
				https://vynno.localhost · HTTP/2 + HTTP/3 · same-origin cookies
			</p>
		</div>
		<div class="rounded-md border border-outline-variant bg-surface-container-lowest p-3.5">
			<div class="font-mono text-[11px] text-primary">02 · Frontend</div>
			<div class="mt-1 text-sm font-semibold text-on-surface">SvelteKit (Svelte 5)</div>
			<p class="mt-1 text-xs text-on-surface-variant">
				Tailwind v4 tokens · Paraglide EN/PL · proxies /v1 to Go API
			</p>
		</div>
		<div class="rounded-md border border-outline-variant bg-surface-container-lowest p-3.5">
			<div class="font-mono text-[11px] text-primary">03 · Backend</div>
			<div class="mt-1 text-sm font-semibold text-on-surface">Go + Gin + sqlc</div>
			<p class="mt-1 text-xs text-on-surface-variant">
				Hand-written validation · generated OpenAPI · PostgreSQL + goose
			</p>
		</div>
		<div class="rounded-md border border-outline-variant bg-surface-container-lowest p-3.5">
			<div class="font-mono text-[11px] text-secondary">04 · Agent Seam</div>
			<div class="mt-1 text-sm font-semibold text-on-surface">Local Read-Only MCP</div>
			<p class="mt-1 text-xs text-on-surface-variant">
				Lets an AI agent query one account’s focus history without SQL access
			</p>
		</div>
	</div>

	<!-- Design System 4 Rules -->
	<div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
		{#each DESIGN_RULES as rule (rule.num)}
			<div class="rounded-lg border border-outline-variant bg-surface-container-low p-4">
				<div class="font-mono text-xs text-primary">{rule.num}</div>
				<h3 class="mt-1.5 text-sm font-semibold text-on-surface">{rule.title}</h3>
				<p class="mt-1 text-xs leading-relaxed text-on-surface-variant">{rule.detail}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Act III: AI Engineering Lab -->
<section class="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20" aria-labelledby="lab-heading">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div class="max-w-2xl space-y-2">
			<p class="font-mono text-xs uppercase tracking-wider text-primary">
				Act III · AI Engineering Lab
			</p>
			<h2 id="lab-heading" class="text-headline-lg text-on-surface sm:text-3xl">
				Guardrails in action.
			</h2>
			<p class="text-body-md text-on-surface-variant">
				I do not write every line by hand — I use AI agents to plan, implement, and iterate. The
				rule is simple: if a standard matters, encode it as an automated check, not a polite note.
			</p>
		</div>
		<a
			href="/lab"
			class="focus-ring inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:underline"
		>
			<span>Read full process &amp; lessons</span>
			<span aria-hidden="true">→</span>
		</a>
	</div>

	<div class="mt-6">
		<GuardrailsPanel />
	</div>
</section>
