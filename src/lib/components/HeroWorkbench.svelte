<script lang="ts">
	import { onMount } from 'svelte';
	import TimerDial from './TimerDial.svelte';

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
			color: 'var(--dt-primary)',
			defaultTask: 'Reading the Vynno case study'
		},
		{
			id: 'contract',
			name: 'API Contract',
			color: 'var(--dt-secondary)',
			defaultTask: 'Checking session conflicts in vynno-api'
		},
		{
			id: 'insights',
			name: 'Insights',
			color: 'var(--dt-indigo)',
			defaultTask: 'Refining the weekly timeline'
		},
		{
			id: 'ds',
			name: 'Design System',
			color: 'var(--dt-coral)',
			defaultTask: 'Checking alignment of timer digits'
		}
	];

	const BASE_TODAY_SEC = 4 * 3600 + 18 * 60; // 04h 18m
	const DAILY_GOAL_SEC = 8 * 3600; // 08h 00m

	let selectedProjectId = $state(PROJECTS[0].id);
	let taskNote = $state(PROJECTS[0].defaultTask);
	let running = $state(true);
	let startedAt = $state(0);
	let elapsedSec = $state(0);
	let committedSec = $state(0);
	let commits = $state<CommitEntry[]>([
		{
			id: 1,
			project: PROJECTS[1],
			task: 'Generated client types from OpenAPI',
			durationSec: 3420,
			endedAt: '11:15'
		}
	]);
	let nextId = 2;

	const activeProject = $derived(PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0]);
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

	function secondsSinceStart() {
		return Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
	}

	function startTimer() {
		startedAt = Date.now();
		elapsedSec = 0;
		running = true;
	}

	function toggleTimer() {
		if (!running) {
			startTimer();
			return;
		}

		elapsedSec = Math.max(1, secondsSinceStart());
		committedSec += elapsedSec;
		commits = [
			{
				id: nextId++,
				project: activeProject,
				task: taskNote.trim() || activeProject.defaultTask,
				durationSec: elapsedSec,
				endedAt: new Date().toTimeString().slice(0, 5)
			},
			...commits
		].slice(0, 3);
		running = false;
	}

	onMount(startTimer);

	$effect(() => {
		if (!running) return;
		const timer = setInterval(() => (elapsedSec = secondsSinceStart()), 1000);
		return () => clearInterval(timer);
	});
</script>

<section aria-labelledby="timer-heading">
	<h2 id="timer-heading" class="case-heading">Time this visit</h2>
	<p class="mt-3 text-pretty text-on-surface-variant">
		This timer started when you opened the page. Stop it to add a session to the sample log.
		Reloading clears your changes.
	</p>

	<div class="mt-6 grid items-center gap-8 md:mt-10 md:grid-cols-[4fr_5fr] md:gap-12">
		<TimerDial {running} seconds={elapsedSec} {startedAt} toggle={toggleTimer} />

		<div class="min-w-0 space-y-5">
			<div
				role="group"
				aria-label="Select project"
				class="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
			>
				{#each PROJECTS as project (project.id)}
					{@const active = project.id === selectedProjectId}
					<button
						type="button"
						disabled={running && !active}
						aria-pressed={active}
						onclick={() => selectProject(project)}
						class="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-2.5 text-sm transition-colors {active
							? 'border-outline bg-surface-container text-on-surface'
							: 'cursor-pointer border-transparent text-on-surface-variant enabled:hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-65'}"
					>
						<span
							class="size-2 rounded-full"
							style:background-color={project.color}
							aria-hidden="true"
						></span>
						{project.name}
					</button>
				{/each}
			</div>
			<div>
				<label for="hero-session-note" class="text-sm text-on-surface-variant">Session note</label>
				<input
					id="hero-session-note"
					type="text"
					bind:value={taskNote}
					placeholder="What are you working on?"
					class="focus-ring mt-1.5 min-h-11 w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 text-base"
				/>
			</div>

			<div class="space-y-2">
				<div class="flex items-center justify-between font-mono text-xs text-on-surface-variant">
					<span>Demo day <span class="text-on-surface">{formatHm(totalTodaySec)}</span></span>
					<span>{progressPct}% of 08h 00m</span>
				</div>
				<div class="h-1 overflow-hidden rounded-sm bg-surface-container-high">
					<div
						class="h-full origin-left bg-primary motion-safe:transition-transform"
						style:transform="scaleX({progressPct / 100})"
					></div>
				</div>
			</div>

			<div>
				<div class="flex justify-between text-sm text-on-surface-variant">
					<span>Recent sessions</span>
					<span>{commits.length} {commits.length === 1 ? 'entry' : 'entries'}</span>
				</div>
				<ul class="mt-2 min-h-[12rem] sm:min-h-[8.25rem]" aria-live="polite">
					{#each commits as entry (entry.id)}
						<li
							class="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-x-3 border-t border-outline-variant/60 text-sm sm:h-11 sm:grid-cols-[auto_1fr_auto_auto]"
						>
							<span class="inline-flex items-center gap-2">
								<span
									class="size-2 rounded-full"
									style:background-color={entry.project.color}
									aria-hidden="true"
								></span>
								{entry.project.name}
							</span>
							<span
								class="col-span-3 row-start-2 truncate text-on-surface-variant sm:col-span-1 sm:row-auto"
								title={entry.task}
							>
								{entry.task}
							</span>
							<span class="justify-self-end font-mono text-xs text-on-surface-variant"
								>{entry.endedAt}</span
							>
							<span class="font-mono text-xs text-primary">{formatClock(entry.durationSec)}</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
</section>
