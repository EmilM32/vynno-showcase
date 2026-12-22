<script lang="ts">
	import DayRhythm from '$lib/components/DayRhythm.svelte';
	import ProductGallery from '$lib/components/ProductGallery.svelte';
	import HeroWorkbench from '$lib/components/HeroWorkbench.svelte';
	import SessionPath from '$lib/components/SessionPath.svelte';
	import GuardrailsPanel from '$lib/components/GuardrailsPanel.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Vynno — Where the hours went. | Engineering Case Study</title>
	<meta
		name="description"
		content="A local-first focus timer built with SvelteKit, Go and PostgreSQL. Compare two workdays, try the timer and see how I test changes made by AI agents."
	/>
	<meta property="og:title" content="Vynno — Where the hours went." />
	<meta
		property="og:description"
		content="Two days with the same total can look very different. Explore Vynno, the local focus timer I use every day."
	/>
	<meta property="og:type" content="website" />
</svelte:head>

<DayRhythm />

<div class="mx-auto max-w-6xl divide-y divide-outline-variant/60 px-5 sm:px-6">
	<div class="chapter border-t border-outline-variant/60">
		<ProductGallery />
	</div>

	<div class="chapter">
		<HeroWorkbench />
	</div>

	<div class="chapter">
		<SessionPath />
		<div class="mt-8 flex flex-wrap gap-x-8 text-sm text-primary">
			<a href="/architecture" class="focus-ring py-3 hover:underline">Explore architecture →</a>
			<a
				href="/diagrams/start-session.html"
				target="_blank"
				rel="noreferrer"
				class="focus-ring py-3 hover:underline"
				>Full sequence diagram <span aria-hidden="true" class="inline-block -rotate-45">→</span></a
			>
		</div>
	</div>

	<section class="chapter" aria-labelledby="lab-heading">
		<h2 id="lab-heading" class="case-heading">What I check when an agent writes code</h2>
		<div class="mt-6">
			<GuardrailsPanel />
		</div>
		<a href="/lab" class="focus-ring mt-4 inline-block py-3 text-sm text-primary hover:underline">
			Inside the AI Lab →
		</a>
	</section>

	<div class="flex flex-wrap items-center justify-between gap-5 pt-12">
		<div>
			<h2 class="case-heading">Run Vynno locally</h2>
			<p class="mt-3 font-mono text-xs text-on-surface-variant sm:text-sm">
				{data.pulse.version} · SvelteKit + Go + PostgreSQL
			</p>
		</div>
		<a
			href="/run"
			class="focus-ring press inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-on-primary"
		>
			Open the setup guide →
		</a>
	</div>
</div>

<style>
	.chapter {
		padding-block: clamp(3rem, 5vw, 4.5rem);
	}
</style>
