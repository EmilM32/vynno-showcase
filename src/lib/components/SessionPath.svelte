<script lang="ts">
	let conflict = $state(false);
	const steps = $derived([
		['Browser', 'POST /v1/sessions'],
		['SvelteKit', 'Forward the request and session cookie.'],
		[
			'Go API',
			conflict
				? 'Find the open session. Keep it running.'
				: 'Check the project and look for an open session.'
		],
		['PostgreSQL', conflict ? 'No new row.' : 'Insert one active session.']
	]);
</script>

<section class="grid gap-8 md:grid-cols-[4fr_5fr] md:gap-12" aria-labelledby="path-heading">
	<div>
		<h2 id="path-heading" class="case-heading">One clock at a time</h2>
		<p class="mt-4 max-w-md text-pretty leading-relaxed text-on-surface-variant">
			What happens if I press Start in two tabs? The Go API decides which session to keep. A unique
			index in PostgreSQL enforces the same rule if the requests arrive together.
		</p>
		<div class="view-switch mt-4" role="group" aria-label="Example request">
			<button
				class="focus-ring"
				type="button"
				aria-pressed={!conflict}
				onclick={() => (conflict = false)}>First start</button
			>
			<button
				class="focus-ring"
				type="button"
				aria-pressed={conflict}
				onclick={() => (conflict = true)}>Second start</button
			>
		</div>
	</div>

	<div>
		<ol aria-label="Request path">
			{#each steps as [name, detail], i (name)}
				<li
					class="relative grid grid-cols-[7rem_1fr] gap-x-3 pb-5 pl-6 text-sm sm:grid-cols-[8rem_1fr] sm:text-base"
				>
					<span
						class="absolute top-2 left-0 size-2 rounded-full {conflict && i === 3
							? 'border border-outline'
							: 'bg-primary'}"
						aria-hidden="true"
					></span>
					<span class="font-medium">{name}</span>
					<span class={i === 0 ? 'font-mono text-sm' : 'text-on-surface-variant'}>{detail}</span>
				</li>
			{/each}
		</ol>
		<p
			role="status"
			class="flex flex-wrap gap-x-4 gap-y-1 border-t border-outline-variant pt-4 text-sm"
		>
			<span class="font-mono {conflict ? 'text-tertiary' : 'text-primary'}">
				{conflict ? '409 Conflict' : '201 Created'}
			</span>
			<span>{conflict ? 'The first timer keeps running.' : 'The timer starts.'}</span>
		</p>
	</div>
</section>

<style>
	li:not(:last-child)::before {
		content: '';
		position: absolute;
		left: 3.5px;
		top: 1rem;
		height: calc(100% - 0.5rem);
		width: 1px;
		background-color: var(--dt-outline-variant);
	}
	@media (max-width: 29rem) {
		li {
			grid-template-columns: 1fr;
			gap: 0.25rem;
		}
	}
</style>
