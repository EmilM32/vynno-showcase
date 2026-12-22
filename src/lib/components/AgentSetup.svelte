<script lang="ts">
	import { page } from '$app/state';
	import { onDestroy } from 'svelte';
	import { modes, type Mode } from '$lib/setup';

	let { mode }: { mode: Mode } = $props();

	const label = $derived(mode === 'prod' ? modes[0].label : modes[1].label);
	const guide = $derived(new URL('/setup.md', page.url).href);
	const prompt = $derived(`Set up Vynno on my machine in ${label} mode.
Follow the setup guide at ${guide}
If you cannot read it, ask me to paste it.
Check my environment first. Preserve existing files and data. Ask before system changes, sudo, trusting certificates or loading demo data.
Verify the API, database and UI. Leave the app running and give me its URL and the commands to stop and restart it.`);

	let state = $state<'idle' | 'copied' | 'manual'>('idle');
	let timer: ReturnType<typeof setTimeout> | undefined;
	onDestroy(() => clearTimeout(timer));

	async function copy() {
		try {
			await navigator.clipboard.writeText(prompt);
			state = 'copied';
			clearTimeout(timer);
			timer = setTimeout(() => (state = 'idle'), 2000);
		} catch {
			state = 'manual';
		}
	}
</script>

<section aria-labelledby="agent-heading" class="border-b border-outline-variant pb-8">
	<div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
		<div class="max-w-xl">
			<h2 id="agent-heading" class="text-xl font-medium tracking-tight sm:text-2xl">
				Let your agent handle it.
			</h2>
			<p class="mt-2 text-sm leading-relaxed text-on-surface-variant sm:text-base">
				Paste the prompt into a coding agent with access to your terminal.
				{#if mode === 'prod'}
					The prompt asks it to check your setup and get approval before enabling HTTPS.
				{:else}
					It can start Vite and the API without touching your daily data.
				{/if}
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-x-5 gap-y-1">
			<button
				type="button"
				onclick={copy}
				class="focus-ring press inline-flex min-h-11 min-w-36 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-on-primary hover:brightness-110"
			>
				<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
					{#if state === 'copied'}
						<path d="m2 8 4 4 8-8" />
					{:else}
						<rect x="5.5" y="5.5" width="9" height="9" rx="1.5" />
						<path d="M3 10H2.75a1.25 1.25 0 0 1-1.25-1.25v-6a1.25 1.25 0 0 1 1.25-1.25h6A1.25 1.25 0 0 1 10 2.75V3" />
					{/if}
				</svg>
				{state === 'copied' ? 'Copied' : 'Copy prompt'}
			</button>
			<a href="/setup.md" target="_blank" rel="noreferrer" class="focus-ring inline-flex min-h-11 items-center gap-1 font-mono text-sm text-primary hover:underline">
				setup.md <span aria-hidden="true" class="-rotate-45">→</span>
			</a>
		</div>
	</div>
	<p role="status" class={state === 'manual' ? 'mt-4 text-sm text-on-surface-variant' : 'sr-only'}>
		{#if state === 'manual'}
			Clipboard unavailable. Select and copy the prompt below.
		{:else if state === 'copied'}
			{label} prompt copied.
		{/if}
	</p>
	{#if state === 'manual'}
		<textarea
			readonly
			aria-label="Setup prompt"
			value={prompt}
			onfocus={(event) => event.currentTarget.select()}
			rows="7"
			class="focus-ring mt-2 w-full rounded-md border border-outline-variant bg-surface-container-lowest p-3 font-mono text-sm"
		></textarea>
	{/if}
</section>
