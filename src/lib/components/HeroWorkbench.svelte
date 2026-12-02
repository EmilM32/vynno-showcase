<script lang="ts">
	import { onMount } from 'svelte';

	type Project = {
		id: string;
		name: string;
		color: string;
		defaultTask: string;
	};

	type CommitEntry = {
		id: number;
		project: Project;
		task: string;
		durationSec: number;
		endedAt: string;
	};

	const PROJECTS: readonly Project[] = [
		{
			id: 'identity',
			name: 'Identity',
			color: '#8ed5ff',
			defaultTask: 'Reviewing ADR-0008 HttpOnly cookie session flow & edge cases'
		},
		{
			id: 'contract',
			name: 'API Contract',
			color: '#4de082',
			defaultTask: 'Syncing /v1/sessions conflict error vectors with vynno-api'
		},
		{
			id: 'insights',
			name: 'Insights',
			color: '#a5b4fc',
			defaultTask: 'Tuning weekly timeline hour density for 14-hour workdays'
		},
		{
			id: 'ds',
			name: 'Design System',
			color: '#fb923c',
			defaultTask: 'Auditing primitive guard tests & tabular numeral alignment'
		}
	];

	const BASE_TODAY_SEC = 4 * 3600 + 18 * 60; // 04h 18m
	const DAILY_GOAL_SEC = 8 * 3600; // 08h 00m

	let selectedProjectId = $state(PROJECTS[0].id);
	let taskNote = $state(PROJECTS[0].defaultTask);
	let running = $state(true);
	let elapsedSec = $state(0);
	let committedSec = $state(0);
	let commits = $state<CommitEntry[]>([
		{
			id: 1,
			project: PROJECTS[1],
			task: 'Generated OpenAPI client types from Go handler specs',
			durationSec: 3420,
			endedAt: '11:15'
		}
	]);
	let nextId = 2;

	const activeProject = $derived(
		PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0]
	);
	const totalTodaySec = $derived(BASE_TODAY_SEC + committedSec + (running ? elapsedSec : 0));
	const progressPct = $derived(Math.min(100, Math.round((totalTodaySec / DAILY_GOAL_SEC) * 100)));

	function formatClock(totalSeconds: number): string {
		const h = Math.floor(totalSeconds / 3600);
		const m = Math.floor((totalSeconds % 3600) / 60);
		const s = totalSeconds % 60;
		return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
	}

	function formatHm(totalSeconds: number): string {
		const h = Math.floor(totalSeconds / 3600);
		const m = Math.floor((totalSeconds % 3600) / 60);
		return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
	}

	function selectProject(project: Project) {
		if (running) return;
		selectedProjectId = project.id;
		taskNote = project.defaultTask;
	}

	function toggleTimer() {
		if (running) {
			const recorded = Math.max(1, elapsedSec);
			committedSec += recorded;
			const endedAt = new Date().toTimeString().slice(0, 5);
			commits = [
				{
					id: nextId++,
					project: activeProject,
					task: taskNote.trim() || activeProject.defaultTask,
					durationSec: recorded,
					endedAt
				},
				...commits
			].slice(0, 3);
			elapsedSec = 0;
			running = false;
		} else {
			elapsedSec = 0;
			running = true;
		}
	}

	onMount(() => {
		const timer = setInterval(() => {
			if (running) elapsedSec += 1;
		}, 1000);
		return () => clearInterval(timer);
	});
</script>

<div
	class="overflow-hidden rounded-xl bg-surface-container shadow-[0_0_0_1px_rgba(255,255,255,0.09)]"
>
	<!-- Window chrome with live status -->
	<div
		class="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-4 py-2.5"
	>
		<div class="flex items-center gap-2 font-mono text-xs text-on-surface-variant">
			<span class="text-primary">vynno.localhost</span>
			<span aria-hidden="true">/</span>
			<span class="text-on-surface">timer</span>
		</div>
		<div class="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em]">
			<span
				class="size-1.5 rounded-full {running ? 'bg-secondary' : 'bg-outline'}"
				aria-hidden="true"
			></span>
			<span class={running ? 'text-secondary' : 'text-on-surface-variant'}>
				{running ? 'Session live' : 'Ready'}
			</span>
		</div>
	</div>

	<div class="space-y-5 p-5">
		<!-- Clock readout + primary toggle -->
		<div class="flex flex-wrap items-end justify-between gap-4">
			<div>
				<div class="font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
					Active clock · 1 open session max
				</div>
				<div
					class="tabular mt-1.5 font-mono text-5xl font-medium leading-none tracking-[-0.03em] text-on-surface sm:text-[3.5rem]"
					role="timer"
					aria-label="Active session duration"
				>
					{formatClock(elapsedSec)}
				</div>
			</div>

			<button
				type="button"
				onclick={toggleTimer}
				class="focus-ring press touch-manipulation inline-flex min-h-[44px] items-center gap-2 rounded-md border px-4 font-mono text-sm font-medium transition-colors duration-150 ease-out {running
					? 'border-error/45 bg-error-container/75 text-on-error-container hover:bg-error-container'
					: 'border-primary/40 bg-primary text-on-primary hover:opacity-90'}"
			>
				{#if running}
					<span class="size-2.5 rounded-[2px] bg-current" aria-hidden="true"></span>
					<span>Stop &amp; log</span>
				{:else}
					<span class="ml-0.5" aria-hidden="true">▶</span>
					<span>Start focus</span>
				{/if}
			</button>
		</div>

		<!-- Project selector -->
		<div class="space-y-2">
			<div class="flex items-center justify-between font-mono text-[11px] text-on-surface-variant">
				<span class="uppercase tracking-[0.06em]">Project</span>
				<span>{running ? 'Stop session to switch' : 'Select before starting'}</span>
			</div>
			<div class="flex flex-wrap gap-1.5" role="group" aria-label="Select project">
				{#each PROJECTS as project (project.id)}
					{@const active = project.id === selectedProjectId}
					<button
						type="button"
						disabled={running && !active}
						aria-pressed={active}
						onclick={() => selectProject(project)}
						class="focus-ring touch-manipulation inline-flex min-h-[36px] items-center gap-2 rounded-md border px-3 font-mono text-xs font-medium transition-colors duration-150 ease-out {active
							? 'border-primary/60 bg-surface-container-highest text-on-surface'
							: running
								? 'cursor-not-allowed border-outline-variant/40 bg-surface-container-low text-on-surface-variant/40'
								: 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-outline hover:text-on-surface'}"
					>
						<span
							class="size-2 rounded-full"
							style="background-color: {project.color};"
							aria-hidden="true"
						></span>
						<span>{project.name}</span>
					</button>
				{/each}
			</div>
		</div>

		<!-- Editable task note (16px on coarse pointers to prevent iOS zoom) -->
		<div>
			<label
				for="hero-session-note"
				class="block font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant"
			>
				Session note
			</label>
			<input
				id="hero-session-note"
				type="text"
				bind:value={taskNote}
				placeholder="What are you working on?"
				class="focus-ring mt-1.5 w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-base text-on-surface placeholder:text-on-surface-variant/50 pointer-fine:text-xs"
			/>
		</div>

		<!-- Daily goal progress -->
		<div class="space-y-2 border-t border-outline-variant pt-4">
			<div class="flex items-center justify-between font-mono text-xs">
				<div class="flex items-center gap-2">
					<span class="text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
						Today
					</span>
					<span class="tabular font-medium text-on-surface">{formatHm(totalTodaySec)}</span>
				</div>
				<span class="tabular text-on-surface-variant">{progressPct}% of 08h 00m</span>
			</div>
			<div class="h-1.5 w-full overflow-hidden rounded-sm bg-surface-container-lowest">
				<div
					class="h-full origin-left rounded-sm bg-primary transition-transform duration-300 ease-out"
					style="transform: scaleX({progressPct / 100});"
				></div>
			</div>
		</div>

		<!-- Recent commits -->
		<div class="space-y-1.5 border-t border-outline-variant pt-4">
			<div
				class="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant"
			>
				<span>Today’s committed log</span>
				<span class="tabular">
					{commits.length} {commits.length === 1 ? 'entry' : 'entries'}
				</span>
			</div>
			<ul class="space-y-1.5" aria-live="polite">
				{#each commits as entry (entry.id)}
					<li
						class="flex items-center justify-between gap-3 rounded-md bg-surface-container-lowest px-3 py-2 font-mono text-xs"
					>
						<div class="flex min-w-0 items-center gap-2">
							<span
								class="size-2 shrink-0 rounded-full"
								style="background-color: {entry.project.color};"
								aria-hidden="true"
							></span>
							<span class="shrink-0 text-on-surface">{entry.project.name}</span>
							<span class="truncate text-on-surface-variant" title={entry.task}>
								{entry.task}
							</span>
						</div>
						<div class="tabular flex shrink-0 items-center gap-2">
							<span class="text-on-surface-variant">{entry.endedAt}</span>
							<span class="text-primary">{formatClock(entry.durationSec)}</span>
						</div>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>
