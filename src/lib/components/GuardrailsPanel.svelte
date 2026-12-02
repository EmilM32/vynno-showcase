<script lang="ts">
	type GuardrailTab = {
		id: 'ui' | 'contract' | 'domain';
		label: string;
		command: string;
		summary: string;
		catches: string[];
		snippet: string;
		sourceLabel: string;
		sourceUrl: string;
	};

	const TABS: readonly GuardrailTab[] = [
		{
			id: 'ui',
			label: 'UI Drift',
			command: 'npm test -- primitives.guard.test.ts',
			summary:
				'Prompts drift across sessions. A Vitest AST/source guard blocks raw controls and hardcoded colors on every commit and push.',
			catches: [
				'Raw <button>, <input>, or <select> outside src/lib/components/ui/',
				'Hardcoded hex values, --dt-* vars, or Tailwind palette classes in views',
				'Unlocalized string literals instead of Paraglide message keys'
			],
			snippet: `FAIL  src/lib/components/ui/primitives.guard.test.ts
  × no raw <button> outside ui primitives
    Found <button> in src/routes/logs/LogRow.svelte:42
    Use $lib/components/ui/Button.svelte or IconButton.svelte.`,
			sourceLabel: 'ADR-0017 · UI Primitives',
			sourceUrl: 'https://github.com/EmilM32/vynno/blob/main/docs/adr/0017-ui-primitives.md'
		},
		{
			id: 'contract',
			label: 'Contract Drift',
			command: './scripts/sync-contract --check',
			summary:
				'Backend owns docs/api-contract.md. A pre-push hook verifies the SvelteKit frontend copy and shared test vectors never diverge.',
			catches: [
				'Undocumented fields, query params, or error codes added by an agent',
				'Stale frontend schemas when Go handlers evolve',
				'OpenAPI drift — spec is generated directly from Server.route(...)'
			],
			snippet: `$ ./scripts/sync-contract --check
  checking ../vynno/docs/api-contract.md ... OK
  checking ../vynno/src/lib/api/vectors.json ... OK
  contract seam verified (0 diffs)`,
			sourceLabel: 'docs/api-contract.md',
			sourceUrl: 'https://github.com/EmilM32/vynno-api/blob/main/docs/api-contract.md'
		},
		{
			id: 'domain',
			label: 'Domain Invariants',
			command: 'go test ./internal/domain/... ./internal/service/...',
			summary:
				'Business rules live in internal/domain with zero Gin or SQL imports, backed by real Postgres transaction tests in CI.',
			catches: [
				'Starting a second timer while another session is still open (409 Conflict)',
				'Client-supplied timestamps violating session start/end ordering',
				'Accidental production wipes — cmd/devdata refuses any DB except vynno_dev'
			],
			snippet: `=== RUN   TestStartSession_RejectsConcurrentActiveSession
--- PASS: TestStartSession_RejectsConcurrentActiveSession (0.04s)
=== RUN   TestStore_Transactions_Postgres
--- PASS: TestStore_Transactions_Postgres (0.19s)`,
			sourceLabel: 'docs/domain-model.md',
			sourceUrl: 'https://github.com/EmilM32/vynno-api/blob/main/docs/domain-model.md'
		}
	];

	let activeId = $state<GuardrailTab['id']>('ui');
	const active = $derived(TABS.find((t) => t.id === activeId) ?? TABS[0]);
</script>

<div class="overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
	<div
		role="tablist"
		aria-label="Engineering guardrails"
		class="flex flex-wrap border-b border-outline-variant bg-surface-container-low"
	>
		{#each TABS as tab (tab.id)}
			{@const selected = tab.id === activeId}
			<button
				type="button"
				role="tab"
				aria-selected={selected}
				onclick={() => (activeId = tab.id)}
				class="focus-ring border-b-2 px-4 py-2.5 font-mono text-xs transition-colors {selected
					? 'border-primary bg-surface-container text-on-surface font-medium'
					: 'border-transparent text-on-surface-variant hover:bg-surface-container/60 hover:text-on-surface'}"
			>
				{tab.label}
			</button>
		{/each}
	</div>

	<div class="grid gap-6 p-5 lg:grid-cols-12">
		<div class="space-y-4 lg:col-span-6">
			<p class="text-body-md text-on-surface">{active.summary}</p>
			<ul class="space-y-2 text-sm text-on-surface-variant">
				{#each active.catches as item (item)}
					<li class="flex items-start gap-2.5">
						<span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
						<span>{item}</span>
					</li>
				{/each}
			</ul>
			<div>
				<a
					href={active.sourceUrl}
					target="_blank"
					rel="noreferrer"
					class="focus-ring inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:underline"
				>
					<span>Read {active.sourceLabel}</span>
					<span aria-hidden="true">↗</span>
				</a>
			</div>
		</div>

		<div class="flex flex-col justify-between gap-3 lg:col-span-6">
			<div
				class="overflow-x-auto rounded-md border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs"
			>
				<div class="mb-2.5 flex items-center justify-between border-b border-outline-variant pb-2">
					<span class="text-on-surface-variant">$ {active.command}</span>
					<span class="text-[10px] uppercase tracking-wider text-secondary">Automated Gate</span>
				</div>
				<pre class="whitespace-pre-wrap leading-relaxed text-on-surface-variant">{active.snippet}</pre>
			</div>
		</div>
	</div>
</div>
