<script lang="ts">
	// Each stroke represents three minutes of the 09:00–17:00 working day.
	const STEP = 3;
	const START_HOUR = 9;
	const HOURS = 8;
	const SLOTS = (HOURS * 60) / STEP;

	function timeAt(slot: number) {
		const minutes = START_HOUR * 60 + slot * STEP;
		return [Math.floor(minutes / 60), minutes % 60]
			.map((n) => String(n).padStart(2, '0'))
			.join(':');
	}

	function sampleDay(name: string, sessions: [start: number, length: number][]) {
		const slots = sessions.flatMap(([start, length]) =>
			Array.from({ length }, (_, i) => start + i)
		);
		const longest = Math.max(...sessions.map(([, length]) => length)) * STEP;
		return {
			name,
			slots,
			count: sessions.length,
			total: slots.length * STEP,
			longest: (longest >= 60 ? Math.floor(longest / 60) + 'h ' : '') + (longest % 60) + 'm',
			ranges: sessions.map(([start, length]) => timeAt(start) + ' to ' + timeAt(start + length))
		};
	}

	const days = [
		sampleDay('Monday', [
			[6, 32],
			[47, 18],
			[95, 36]
		]),
		sampleDay('Tuesday', [
			[2, 6],
			[12, 8],
			[23, 4],
			[32, 9],
			[45, 7],
			[56, 10],
			[79, 6],
			[90, 8],
			[104, 9],
			[118, 5],
			[133, 7],
			[147, 7]
		])
	];

	let day = $state.raw(days[0]);
</script>

<section class="mx-auto max-w-6xl px-5 sm:px-6" aria-labelledby="rhythm-heading">
	<div class="intro">
		<div>
			<h1 id="rhythm-heading" class="text-balance text-on-surface">
				Where the hours went<span class="ml-[0.03em] text-primary">.</span>
			</h1>
			<p
				class="mt-4 max-w-[43ch] text-base leading-relaxed text-pretty text-on-surface-variant sm:text-lg"
			>
				I built Vynno to track my work locally. These two sample days show what a daily total leaves
				out.
			</p>
		</div>
		<p class="total tabular font-mono">
			{Math.floor(day.total / 60)}<span>h</span>{day.total % 60}<span>m</span>
		</p>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
		<div role="group" aria-label="Sample day" class="view-switch">
			{#each days as sample (sample.name)}
				<button
					type="button"
					class="focus-ring"
					aria-pressed={day === sample}
					onclick={() => (day = sample)}
				>
					{sample.name}
				</button>
			{/each}
		</div>
		<p
			class="flex w-full items-center justify-between gap-4 font-mono text-xs sm:w-auto sm:text-sm"
			aria-live="polite"
			aria-atomic="true"
		>
			<span><span class="sr-only">{day.name}, </span>{day.count} sessions</span>
			<span class="sm:border-l sm:border-outline-variant sm:pl-4">
				<span class="text-on-surface-variant">Longest</span>
				{day.longest}
			</span>
		</p>
	</div>

	<svg
		role="img"
		aria-label="{day.name} sessions from {day.ranges.join(', ')}"
		class="mt-6 h-[clamp(4.5rem,10vw,8rem)] w-full"
		viewBox="0 0 {SLOTS} 100"
		preserveAspectRatio="none"
	>
		<path
			d="M.2 94h{SLOTS}"
			stroke-dasharray=".6 .4"
			stroke-width="12"
			class="stroke-outline-variant"
		/>
		<path
			d="M.2 88h{SLOTS}"
			stroke-dasharray=".6 {60 / STEP - 0.6}"
			stroke-width="24"
			class="stroke-outline-variant"
		/>
		<!-- Keep each stroke mounted so the same minutes move between sessions. -->
		{#each day.slots as slot, i (i)}
			<rect
				x=".2"
				width=".6"
				height="100"
				class="fill-primary"
				style:transform="translateX({(slot / SLOTS) * 100}%)"
				style:--delay="{i}ms"
			/>
		{/each}
	</svg>
	<div
		class="relative mt-3 grid grid-cols-4 font-mono text-[11px] text-on-surface-variant sm:text-sm"
		aria-hidden="true"
	>
		{#each [0, 2, 4, 6] as hour}
			<span class="w-fit not-first:-translate-x-1/2">{timeAt((hour * 60) / STEP)}</span>
		{/each}
		<span class="absolute right-0">{timeAt(SLOTS)}</span>
	</div>
</section>

<style>
	section {
		padding-block: clamp(3rem, 5.8vw, 5.25rem);
	}
	.intro {
		display: grid;
		align-items: center;
		gap: 2rem;
		margin-bottom: clamp(2.5rem, 4.7vw, 4.5rem);
	}
	h1 {
		font-size: clamp(1.7rem, 8.5vw, 2.75rem);
		font-weight: 550;
		letter-spacing: -0.047em;
		line-height: 1.08;
	}
	.total {
		display: flex;
		align-items: baseline;
		margin-left: -0.06em;
		font-size: min(25vw, 8rem);
		letter-spacing: -0.08em;
		line-height: 1;
	}
	.total span {
		margin-left: 0.12em;
		font: 450 0.46em/1 var(--font-sans);
		letter-spacing: -0.06em;
		color: var(--dt-primary);
	}
	.total span:first-child {
		margin-right: 0.42em;
	}
	@media (min-width: 48rem) {
		.intro {
			grid-template-columns: 1fr 1.1fr;
		}
		.total {
			order: -1;
			font-size: min(12.5vw, 9.5rem);
		}
		h1 {
			font-size: min(4.2vw, 3rem);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		rect {
			transition: transform 320ms var(--ease-out) var(--delay);
		}
	}
</style>
