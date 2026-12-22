<script lang="ts">
	const views = [
		{
			name: 'Timer',
			image: 'timer',
			alt: 'A timer running on the Identity project and recent tasks',
			caption: 'Start a session with a project and a short note.'
		},
		{
			name: 'Insights',
			image: 'insights',
			alt: 'A weekly timeline with work sessions plotted by hour and colour-coded by project',
			caption: 'Follow a project through the week and see where a long session broke up.'
		},
		{
			name: 'Logs',
			image: 'logs-grouped',
			alt: 'Activity grouped by day, with durations and individual tasks',
			caption: 'Expand a day to correct a time or edit a note in place.'
		},
		{
			name: 'Projects',
			image: 'projects',
			alt: 'The project list with matching colour swatches and archive controls',
			caption: 'Each project keeps the same colour across the timer, logs and timeline.'
		}
	];

	let view = $state.raw(views[1]);
	const source = $derived('/images/screens/' + view.image + '.webp');
</script>

<section aria-labelledby="product-heading">
	<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
		<h2 id="product-heading" class="case-heading">Inside Vynno</h2>
		<div role="group" aria-label="Product screen" class="view-switch">
			{#each views as item (item.name)}
				<button
					type="button"
					class="focus-ring"
					aria-pressed={item === view}
					onclick={() => (view = item)}
				>
					{item.name}
				</button>
			{/each}
		</div>
	</div>

	<figure class="mt-6 sm:mt-8">
		<a
			class="focus-ring group block"
			href={source}
			target="_blank"
			rel="noreferrer"
			aria-label="Open full-size {view.name} screenshot in a new tab"
		>
			<div
				class="overflow-hidden rounded-lg border border-outline-variant/70 bg-surface-container-lowest group-hover:border-outline"
			>
				{#key view}
					<img
						src={source}
						alt={view.alt}
						width="1440"
						height="900"
						loading="lazy"
						class="h-auto w-full"
					/>
				{/key}
			</div>
			<span class="mt-4 float-right ml-4 pr-1.5 text-sm text-primary group-hover:underline"
				>Full size <span aria-hidden="true" class="inline-block -rotate-45">→</span></span
			>
		</a>
		<figcaption class="mt-4 text-sm leading-relaxed text-on-surface-variant" aria-live="polite">
			{view.caption}
		</figcaption>
	</figure>
</section>

<style>
	@media (prefers-reduced-motion: no-preference) {
		img {
			animation: reveal var(--duration-ui) var(--ease-out);
		}
	}
	@keyframes reveal {
		from {
			opacity: 0.65;
			transform: translateY(3px);
		}
	}
</style>
