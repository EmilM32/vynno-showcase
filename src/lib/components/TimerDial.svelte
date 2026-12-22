<script lang="ts">
	import { cubicInOut } from 'svelte/easing';
	import { prefersReducedMotion, Tween } from 'svelte/motion';

	let {
		running,
		seconds,
		startedAt,
		toggle
	}: {
		running: boolean;
		seconds: number;
		startedAt: number;
		toggle: () => void;
	} = $props();

	const maskId = $props.id();
	const progress = new Tween(0, { easing: cubicInOut });
	$effect(() => {
		progress.set(running ? 0 : 1, { duration: prefersReducedMotion.current ? 0 : 400 });
	});
	const scale = $derived(scalePath(progress.current));
	const readout = $derived(
		[
			...(seconds >= 3600 ? [Math.floor(seconds / 3600)] : []),
			Math.floor(seconds / 60) % 60,
			seconds % 60
		]
			.map((part) => String(part).padStart(2, '0'))
			.join(':')
	);

	// Turn the opening in the Vynno ring upward, then straighten the arc into a ruler.
	// Keep its width constant as the radius grows and the arc becomes shallower.
	function scalePath(t: number) {
		if (t >= 0.9999) return 'M330 301H30';
		const middle = Math.PI * (1 - 0.5 * Math.min(1, t * 2));
		const halfAngle = (1 - t) * ((Math.PI * 142.5) / 180);
		const radius = 150 / Math.sin(Math.min(halfAngle, Math.PI / 2));
		const offset = 150 - 29 * t - radius;
		const cx = 180 + offset * Math.cos(middle);
		const cy = 180 + offset * Math.sin(middle);
		const point = (angle: number) =>
			cx + radius * Math.cos(angle) + ' ' + (cy + radius * Math.sin(angle));
		return (
			'M' +
			point(middle - halfAngle) +
			' A' +
			radius +
			' ' +
			radius +
			' 0 ' +
			(halfAngle > Math.PI / 2 ? 1 : 0) +
			' 1 ' +
			point(middle + halfAngle)
		);
	}

	function wallTime(ms: number) {
		return new Date(ms).toTimeString().slice(0, 8);
	}
</script>

<div class="dial mx-auto" class:logged={!running}>
	<svg viewBox="0 0 360 360" aria-hidden="true" fill="none" class="w-full">
		<mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="360">
			<path
				d={scale}
				pathLength="60"
				stroke="white"
				stroke-width="32"
				stroke-dasharray="{running ? (seconds % 60) + 1 : 60} 60"
			/>
		</mask>
		{#each [false, true] as active}
			<g
				class={active ? 'stroke-primary' : 'stroke-outline/65'}
				mask={active ? 'url(#' + maskId + ')' : undefined}
			>
				<path d={scale} pathLength="60" stroke-width="16" stroke-dasharray=".32 .68" />
				<path d={scale} pathLength="60" stroke-width="28" stroke-dasharray=".32 4.68" />
			</g>
		{/each}
		<path class="tip fill-primary" d="M312 161 343 180 312 199 324 180Z" />
	</svg>
	<div class="absolute inset-0 flex flex-col items-center justify-center gap-[3.5cqw]">
		<div class="text-sm text-on-surface-variant sm:text-base" role="status">
			{running ? 'Session live' : 'Session logged'}
		</div>
		<div
			role="timer"
			aria-label={running ? 'Active session duration' : 'Logged session duration'}
			class="tabular font-mono leading-none tracking-[-0.06em] {seconds >= 3600
				? 'text-[12cqw]'
				: 'text-[18cqw]'}"
		>
			{readout}
		</div>
		<button
			type="button"
			onclick={toggle}
			class="focus-ring press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-on-primary hover:opacity-90"
		>
			{#if running}
				<span class="size-2.5 rounded-[2px] bg-current" aria-hidden="true"></span>
				Stop &amp; log
			{:else}
				<svg aria-hidden="true" viewBox="0 0 10 12" class="h-3 w-2.5 fill-current"
					><path d="M0 0L10 6 0 12Z" /></svg
				>
				Start focus
			{/if}
		</button>
	</div>
	{#if !running}
		<div
			class="range absolute inset-x-[7%] top-[90%] flex justify-between font-mono text-xs text-on-surface-variant"
		>
			<span>{wallTime(startedAt)}</span>
			<span>{wallTime(startedAt + seconds * 1000)}</span>
		</div>
	{/if}
</div>

<style>
	.dial {
		container-type: inline-size;
		position: relative;
		width: min(100%, 24rem);
	}
	.logged .tip {
		opacity: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.tip {
			transition: opacity var(--duration-ui-exit);
		}
		.range {
			animation: reveal var(--duration-ui) 260ms backwards;
		}
	}
	@keyframes reveal {
		from {
			opacity: 0;
		}
	}
</style>
