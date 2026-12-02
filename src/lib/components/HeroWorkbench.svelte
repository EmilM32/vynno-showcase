<script lang="ts">
	import { onMount } from 'svelte';

	type Project = {
		id: string;
		name: string;
		color: string;
		defaultTask: string;
	};

	type LoggedSession = {
		id: number;
		project: Project;
		task: string;
		durationSec: number;
		timeRange: string;
	};

	const PROJECTS: readonly Project[] = [
		{
			id: 'identity',
			name: 'Identity',
			color: '#4cd7f6',
			defaultTask: 'Reviewing ADR-0008 cookie session flow'
		},
		{
			id: 'contract',
			name: 'API Contract',
			color: '#4edea3',
			defaultTask: 'Syncing /v1 error vectors with vynno-api'
		},
		{
			id: 'insights',
			name: 'Insights',
			color: '#adc6ff',
			defaultTask: 'Tuning weekly timeline hour density'
		},
		{
			id: 'ds',
			name: 'Design System',
			color: '#f5a15b',
			defaultTask: 'Auditing primitive guard tests'
		}
	];

	const WEEK_DAYS = [
		{ day: 'Mon', hours: 6.4, blocks: [{ start: 12, width: 28, color: '#4cd7f6' }, { start: 48, width: 34, color: '#adc6ff' }] },
		{ day: 'Tue', hours: 7.2, blocks: [{ start: 8, width: 38, color: '#4edea3' }, { start: 54, width: 32, color: '#4cd7f6' }] },
		{ day: 'Wed', hours: 5.8, blocks: [{ start: 18, width: 24, color: '#f5a15b' }, { start: 46, width: 30, color: '#adc6ff' }] },
		{ day: 'Thu', hours: 6.9, blocks: [{ start: 10, width: 35, color: '#4cd7f6' }, { start: 52, width: 28, color: '#4edea3' }] }
	];

	const BASE_TODAY_SEC = 3 * 3600 + 44 * 60; // 03h 44m
	const DAILY_GOAL_SEC = 8 * 3600; // 08h 00m

	let selectedProjectId = $state(PROJECTS[0].id);
	let taskNote = $state(PROJECTS[0].defaultTask);
	let running = $state(true);
	let elapsedSec = $state(0);
	let committedSec = $state(0);
	let loggedSessions = $state<LoggedSession[]>([]);
	let nextId = 1;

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
			const now = new Date();
			const endLabel = now.toTimeString().slice(0, 5);
			loggedSessions = [
				{
					id: nextId++,
					project: activeProject,
					task: taskNote.trim() || activeProject.defaultTask,
					durationSec: recorded,
					timeRange: `ended ${endLabel}`
				},
				...loggedSessions
			].slice(0, 3);
			elapsedSec = 0;
			running = false;
		} else {
			elapsedSec = 0;
			running = true;
		}
	}

	onMount(() => {
		const interval = setInterval(() => {
			if (running) elapsedSec += 1;
		}, 1000);
		return () => clearInterval(interval);
	});
</script>

<div class="grid gap-4 lg:grid-cols-12">
	<!-- Main Timer Window -->
	<div
		class="overflow-hidden rounded-lg border border-outline-variant bg-surface-container lg:col-span-7"
	>
		<div
			class="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-3.5 py-2"
		>
			<div class="flex items-center gap-1.5" aria-hidden="true">
				<span class="size-2.5 rounded-full bg-outline-variant"></span>
				<span class="size-2.5 rounded-full bg-outline-variant"></span>
				<span class="size-2.5 rounded-full bg-outline-variant"></span>
			</div>
			<span class="font-mono text-[11px] text-on-surface-variant">vynno.localhost/timer</span>
			<span
				class="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider {running
					? 'text-secondary'
					: 'text-on-surface-variant'}"
			>
				<span
					class="size-1.5 rounded-full {running ? 'bg-secondary animate-pulse' : 'bg-outline'}"
				></span>
				{running ? 'Live' : 'Idle'}
			</span>
		</div>

		<div class="space-y-5 p-5">
			<!-- Project Selector -->
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select project">
					{#each PROJECTS as project (project.id)}
						{@const active = project.id === selectedProjectId}
						<button
							type="button"
							disabled={running && !active}
							onclick={() => selectProject(project)}
							class="focus-ring inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-xs transition-colors {active
								? 'border-primary/60 bg-surface-container-highest text-on-surface'
								: running
									? 'cursor-not-allowed border-outline-variant/50 bg-surface-container-low text-on-surface-variant/45'
									: 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-outline hover:text-on-surface'}"
						>
							<span
								class="size-2 rounded-full"
								style="background-color: {project.color};"
								aria-hidden="true"
							></span>
							{project.name}
						</button>
					{/each}
				</div>
				{#if running}
					<span class="font-mono text-[11px] text-on-surface-variant">
						Stop to switch project
					</span>
				{/if}
			</div>

			<!-- Task note -->
			<div
				class="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-xs text-on-surface-variant"
			>
				<span class="text-on-surface-variant/60">note:</span>
				<span class="ml-1.5 text-on-surface">{taskNote}</span>
			</div>

			<!-- Clock + Primary Action -->
			<div class="flex flex-wrap items-center justify-between gap-4">
				<div>
					<div
						class="tabular font-mono text-4xl font-medium tracking-tight text-on-surface sm:text-5xl"
						role="timer"
						aria-label="Active session duration"
					>
						{formatClock(elapsedSec)}
					</div>
					<div class="mt-1.5 flex items-center gap-2 font-mono text-xs text-on-surface-variant">
						<span
							class="size-2 rounded-full"
							style="background-color: {activeProject.color};"
							aria-hidden="true"
						></span>
						<span>{running ? 'ACTIVE' : 'READY'} · Project: {activeProject.name}</span>
					</div>
				</div>

				<button
					type="button"
					onclick={toggleTimer}
					class="focus-ring press inline-flex h-10 items-center gap-2 rounded-md border px-4 font-mono text-sm font-medium transition-colors {running
						? 'border-error/50 bg-error-container/70 text-on-error-container hover:bg-error-container'
						: 'border-primary/50 bg-primary text-on-primary hover:opacity-90'}"
				>
					{#if running}
						<span class="size-2.5 rounded-[2px] bg-current" aria-hidden="true"></span>
						<span>Stop session</span>
					{:else}
						<span aria-hidden="true">▶</span>
						<span>Start session</span>
					{/if}
				</button>
			</div>

			<!-- TODAY progress bar -->
			<div class="space-y-2 border-t border-outline-variant pt-4">
				<div class="flex items-center justify-between font-mono text-xs">
					<div class="flex items-center gap-2.5">
						<span class="text-[11px] uppercase tracking-wider text-on-surface-variant">Today</span>
						<span class="tabular font-medium text-on-surface">{formatHm(totalTodaySec)}</span>
						<span class="text-secondary">↑ 0.4h vs yesterday</span>
					</div>
					<span class="tabular text-on-surface-variant">{progressPct}% · 08h 00m</span>
				</div>
				<div class="h-2 w-full overflow-hidden rounded-sm bg-surface-container-lowest">
					<div
						class="h-full rounded-sm bg-primary transition-[width] duration-300"
						style="width: {progressPct}%;"
					></div>
				</div>
			</div>
		</div>
	</div>

	<!-- Companion Insights / Log Window -->
	<div
		class="flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container lg:col-span-5"
	>
		<div
			class="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-3.5 py-2"
		>
			<span class="font-mono text-[11px] text-on-surface-variant">vynno.localhost/insights</span>
			<span class="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
				Week Rhythm
			</span>
		</div>

		<div class="flex flex-1 flex-col justify-between gap-4 p-4">
			<!-- Week timeline bars -->
			<div class="space-y-2.5">
				<div class="flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
					<span>08:00</span>
					<span>12:00</span>
					<span>16:00</span>
					<span>20:00</span>
				</div>
				<div class="space-y-2">
					{#each WEEK_DAYS as row (row.day)}
						<div class="grid grid-cols-[2.2rem_1fr_2.6rem] items-center gap-2 font-mono text-xs">
							<span class="text-on-surface-variant">{row.day}</span>
							<div class="relative h-4 rounded-sm bg-surface-container-lowest">
								{#each row.blocks as block, idx (idx)}
									<span
										class="absolute top-0.5 bottom-0.5 rounded-[2px] opacity-85"
										style="left: {block.start}%; width: {block.width}%; background-color: {block.color};"
									></span>
								{/each}
							</div>
							<span class="tabular text-right text-on-surface-variant">{row.hours}h</span>
						</div>
					{/each}

					<!-- Today row (live) -->
					<div class="grid grid-cols-[2.2rem_1fr_2.6rem] items-center gap-2 font-mono text-xs">
						<span class="font-medium text-primary">Now</span>
						<div
							class="relative h-4 rounded-sm border border-primary/30 bg-surface-container-lowest"
						>
							<span
								class="absolute top-0.5 bottom-0.5 left-[10%] w-[26%] rounded-[2px] opacity-85"
								style="background-color: #4cd7f6;"
							></span>
							<span
								class="absolute top-0.5 bottom-0.5 left-[44%] rounded-[2px] transition-[width] duration-300"
								style="width: {Math.min(44, 10 + Math.floor((committedSec + elapsedSec) / 6))}%; background-color: {activeProject.color};"
							></span>
						</div>
						<span class="tabular text-right font-medium text-on-surface">
							{(totalTodaySec / 3600).toFixed(1)}h
						</span>
					</div>
				</div>
			</div>

			<!-- Recent session commits -->
			<div class="border-t border-outline-variant pt-3">
				<div
					class="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-on-surface-variant"
				>
					<span>Session log (this visit)</span>
					<span>1 open session max</span>
				</div>
				{#if loggedSessions.length === 0}
					<p class="font-mono text-xs text-on-surface-variant">
						Stop the timer to commit a session to today’s log.
					</p>
				{:else}
					<ul class="space-y-1.5">
						{#each loggedSessions as entry (entry.id)}
							<li
								class="flex items-center justify-between gap-2 rounded bg-surface-container-lowest px-2.5 py-1.5 font-mono text-xs"
							>
								<span class="flex min-w-0 items-center gap-2">
									<span
										class="size-2 shrink-0 rounded-full"
										style="background-color: {entry.project.color};"
									></span>
									<span class="truncate text-on-surface">{entry.project.name}</span>
									<span class="hidden truncate text-on-surface-variant sm:inline">
										· {entry.timeRange}
									</span>
								</span>
								<span class="tabular shrink-0 text-primary">{formatClock(entry.durationSec)}</span>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</div>
	</div>
</div>
