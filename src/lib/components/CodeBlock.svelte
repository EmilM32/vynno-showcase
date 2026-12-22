<script lang="ts">
	let {
		code,
		label = '',
		lang = 'sh'
	}: {
		code: string;
		label?: string;
		lang?: string;
	} = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => {
				copied = false;
			}, 1800);
		} catch {
			// Clipboard API unavailable (non-secure context or denied)
		}
	}
</script>

<div class="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
	{#if label}
		<div
			class="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-low px-3.5 py-2"
		>
			<div class="flex min-w-0 flex-wrap items-center gap-2 [overflow-wrap:anywhere] font-mono text-[11px] text-on-surface-variant">
				<span>{label}</span>
				{#if lang}
					<span class="rounded border border-outline-variant px-1.5 py-0.5 text-[10px] uppercase">
						{lang}
					</span>
				{/if}
			</div>
			<button
				type="button"
				onclick={copy}
				class="focus-ring press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded border border-outline-variant bg-surface-container px-2 py-1 font-mono text-[11px] text-on-surface-variant transition-colors hover:border-outline hover:text-on-surface"
				aria-label={copied ? 'Copied to clipboard' : `Copy ${label}`}
			>
				{#if copied}
					<span class="text-secondary">Copied</span>
				{:else}
					<span>Copy</span>
				{/if}
			</button>
		</div>
	{:else}
		<div class="flex justify-end border-b border-outline-variant/60 bg-surface-container-low px-3 py-1.5">
			<button
				type="button"
				onclick={copy}
				class="focus-ring press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded border border-outline-variant bg-surface-container px-2 py-0.5 font-mono text-[11px] text-on-surface-variant transition-colors hover:border-outline hover:text-on-surface"
				aria-label={copied ? 'Copied to clipboard' : 'Copy snippet'}
			>
				{#if copied}
					<span class="text-secondary">Copied</span>
				{:else}
					<span>Copy</span>
				{/if}
			</button>
		</div>
	{/if}

	<pre class="whitespace-pre-wrap [overflow-wrap:anywhere] p-3.5 font-mono text-xs leading-relaxed text-on-surface"><code>{code}</code></pre>
</div>
