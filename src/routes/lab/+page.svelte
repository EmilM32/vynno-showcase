<script lang="ts">
	import GuardrailsPanel from '$lib/components/GuardrailsPanel.svelte';

	const LOOP_STEPS = [
		{
			step: '01',
			title: 'Write First',
			body: 'Wire change → docs/api-contract.md first. Lifecycle change → docs/domain-model.md. Expensive choice → an ADR before a single line of code.'
		},
		{
			step: '02',
			title: 'Scoped Plan',
			body: 'Multi-day work gets a temporary plan under docs/plans/ while in flight, then gets deleted once its facts live in the contract, ADR, or runbook.'
		},
		{
			step: '03',
			title: 'Agent Implementation',
			body: 'AI agents implement against explicit rules in AGENTS.md and design-system/*.md — never guessing endpoints, colors, or button variants.'
		},
		{
			step: '04',
			title: 'Automated Gates',
			body: 'Every commit and push runs Vitest, primitives.guard.test.ts, svelte-check, go test (with Postgres transactions), and sync-contract --check.'
		}
	];

	const OWNERSHIP = [
		{
			owner: 'Human (Emil)',
			accent: 'text-primary',
			items: [
				'Product direction, taste, and visual density decisions',
				'Domain boundaries and security posture (cookie auth, local-only prod)',
				'Reviewing diffs, rejecting scope creep, and deleting stale plans',
				'Daily dogfooding — using Vynno every day exposes UX friction fast'
			]
		},
		{
			owner: 'AI Agents',
			accent: 'text-secondary',
			items: [
				'Implementing Svelte 5 components, Go handlers, and sqlc migrations',
				'Writing unit, guard, transaction, and Playwright e2e tests',
				'Keeping EN/PL Paraglide message keys and Storybook stories aligned',
				'Refactoring safely inside strict TypeScript + Go compiler boundaries'
			]
		}
	];

	const LESSONS = [
		{
			title: 'Prose rules decay; test guards hold.',
			detail:
				'Telling an agent "please use Button.svelte" works for two turns. Adding primitives.guard.test.ts to Husky made raw controls and hex colors impossible to merge.'
		},
		{
			title: 'Isolate your daily driver from your AI playground.',
			detail:
				'Early experiments risked corrupting real focus data or breaking localhost:443. Separating vynno vs vynno_dev and build/ vs .svelte-kit/e2e-build removed that fear completely.'
		},
		{
			title: 'Two repos need a mechanical seam.',
			detail:
				'Without sync-contract --check, frontend mocks silently diverge from Go handlers. Making docs/api-contract.md canonical turned cross-repo agent work from guesswork into verification.'
		},
		{
			title: 'Small, indexable docs beat one giant prompt.',
			detail:
				'Splitting docs/design-system/ into short topic files (buttons.md, colors.md, motion.md) lets agents load only the exact rules for the component they are editing.'
		}
	];
</script>

<svelte:head>
	<title>AI Engineering Lab — Vynno Case Study</title>
	<meta
		name="description"
		content="How Vynno is built with AI agents: write-first contracts and ADRs, automated UI and backend guardrails, human vs agent ownership, and lessons learned."
	/>
</svelte:head>

<!-- Header -->
<section class="border-b border-outline-variant">
	<div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
		<div class="max-w-3xl space-y-4">
			<p class="font-mono text-xs uppercase tracking-wider text-primary">AI Engineering Lab</p>
			<h1 class="text-3xl font-semibold tracking-tight text-on-surface sm:text-5xl">
				Write it down, then let the agent build.
			</h1>
			<p class="text-base leading-relaxed text-on-surface-variant sm:text-lg">
				Agents write. I review. The product still has to work. Vynno is a deliberate experiment in
				delegating implementation to AI while keeping architecture, UX polish, and data integrity
				under human control.
			</p>
		</div>
	</div>
</section>

<!-- The Write-First Loop -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="loop-heading">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div class="max-w-2xl space-y-2">
			<p class="font-mono text-xs uppercase tracking-wider text-primary">01 · The Method</p>
			<h2 id="loop-heading" class="text-headline-lg text-on-surface">The write-first loop</h2>
		</div>
		<a
			href="/diagrams/write-first.html"
			target="_blank"
			rel="noreferrer"
			class="focus-ring font-mono text-xs text-primary hover:underline"
		>
			Open write-first diagram ↗
		</a>
	</div>

	<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each LOOP_STEPS as item (item.step)}
			<div class="rounded-lg border border-outline-variant bg-surface-container p-4">
				<div class="font-mono text-xs text-primary">{item.step}</div>
				<h3 class="mt-1.5 text-sm font-semibold text-on-surface">{item.title}</h3>
				<p class="mt-1.5 text-xs leading-relaxed text-on-surface-variant">{item.body}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Who Owns What -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="ownership-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">02 · Division of Labor</p>
		<h2 id="ownership-heading" class="text-headline-lg text-on-surface">Who owns what</h2>
	</div>

	<div class="mt-6 grid gap-4 md:grid-cols-2">
		{#each OWNERSHIP as col (col.owner)}
			<div class="rounded-lg border border-outline-variant bg-surface-container p-5">
				<h3 class="font-mono text-xs font-medium uppercase tracking-wider {col.accent}">
					{col.owner}
				</h3>
				<ul class="mt-4 space-y-2.5 text-sm text-on-surface-variant">
					{#each col.items as line (line)}
						<li class="flex items-start gap-2.5">
							<span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-outline" aria-hidden="true"></span>
							<span>{line}</span>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</section>

<!-- Guardrails -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="gates-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">03 · Automated Gates</p>
		<h2 id="gates-heading" class="text-headline-lg text-on-surface">
			Guardrails that actually hold
		</h2>
		<p class="text-body-md text-on-surface-variant">
			Instead of repeating instructions in chat, every recurring failure mode was turned into a fast
			local check or git hook.
		</p>
	</div>

	<div class="mt-6">
		<GuardrailsPanel />
	</div>
</section>

<!-- Lessons Learned -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="lessons-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">04 · Field Notes</p>
		<h2 id="lessons-heading" class="text-headline-lg text-on-surface">
			What worked — and what didn’t
		</h2>
	</div>

	<div class="mt-6 grid gap-4 md:grid-cols-2">
		{#each LESSONS as lesson (lesson.title)}
			<article class="rounded-lg border border-outline-variant bg-surface-container-low p-5">
				<h3 class="text-sm font-semibold text-on-surface">{lesson.title}</h3>
				<p class="mt-2 text-xs leading-relaxed text-on-surface-variant">{lesson.detail}</p>
			</article>
		{/each}
	</div>
</section>

<!-- Links to Living Docs -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
	<div
		class="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-outline-variant bg-surface-container p-5"
	>
		<div>
			<div class="font-mono text-xs uppercase tracking-wider text-on-surface-variant">
				Living Documentation
			</div>
			<p class="mt-1 text-sm text-on-surface">
				This site is a curated case study. Living rules, contracts, and open work stay in the
				repositories.
			</p>
		</div>
		<div class="flex flex-wrap gap-3 font-mono text-xs">
			<a
				href="https://github.com/EmilM32/vynno-api/blob/main/docs/working-agreement.md"
				target="_blank"
				rel="noreferrer"
				class="focus-ring rounded-md border border-outline-variant bg-surface-container-high px-3 py-2 text-on-surface hover:border-outline"
			>
				Working Agreement ↗
			</a>
			<a
				href="https://github.com/EmilM32/vynno/blob/main/docs/open.md"
				target="_blank"
				rel="noreferrer"
				class="focus-ring rounded-md border border-outline-variant bg-surface-container-high px-3 py-2 text-on-surface hover:border-outline"
			>
				Open Work ↗
			</a>
		</div>
	</div>
</section>
