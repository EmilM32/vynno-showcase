<script lang="ts">
	import CaseTabs from './CaseTabs.svelte';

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
				'When an agent adds a raw button to a view, a Vitest check points to the exact line. Using the shared Button keeps focus, sizing and press feedback consistent.',
			catches: [
				'Raw <button>, <input>, or <select> outside src/lib/components/ui/',
				'Hardcoded hex values, --dt-* vars, or Tailwind palette classes in views',
				'Unlocalized string literals instead of Paraglide message keys'
			],
			snippet: `FAIL  primitives.guard.test.ts
Raw <button> outside ui primitives

- <button onclick={save}>{label}</button>
+ <Button onclick={save}>{label}</Button>`,
			sourceLabel: 'ADR-0017 · UI Primitives',
			sourceUrl: 'https://github.com/EmilM32/vynno/blob/main/docs/adr/0017-ui-primitives.md'
		},
		{
			id: 'contract',
			label: 'Contract Drift',
			command: './scripts/sync-contract --check',
			summary:
				'The API repository owns the contract. Before a push, a script compares the frontend copy and test data with the original.',
			catches: [
				'Undocumented fields, query params, or error codes added by an agent',
				'Stale frontend schemas when Go handlers evolve',
				'OpenAPI drift — spec is generated directly from Server.route(...)'
			],
			snippet: `checking ../vynno/docs/api-contract.md ... OK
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
				'An agent can change a handler and still break a session rule. Domain tests check the rules in isolation, then transaction tests exercise PostgreSQL.',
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

<CaseTabs label="Engineering guardrails" items={TABS} bind:value={activeId}>
	<div class="grid items-start gap-6 md:grid-cols-[4fr_5fr] md:gap-12">
		<div class="space-y-4">
			<p class="leading-relaxed text-pretty">{active.summary}</p>
			<ul
				class="list-disc space-y-2 pl-4 text-sm leading-relaxed text-on-surface-variant marker:text-primary"
			>
				{#each active.catches as item (item)}
					<li class="[overflow-wrap:anywhere]">{item}</li>
				{/each}
			</ul>
			<a
				href={active.sourceUrl}
				target="_blank"
				rel="noreferrer"
				class="focus-ring inline-flex min-h-11 items-center gap-1 text-sm text-primary hover:underline"
			>
				{active.sourceLabel} <span aria-hidden="true" class="inline-block -rotate-45">→</span>
			</a>
		</div>

		<figure class="min-w-0 rounded-lg bg-surface-container-lowest p-5 sm:p-6">
			<figcaption
				class="mb-4 border-b border-outline-variant/60 pb-4 font-mono text-xs break-words text-primary sm:text-sm"
			>
				$ {active.command}
			</figcaption>
			<pre
				class="font-mono text-xs leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] sm:text-sm">{active.snippet}</pre>
		</figure>
	</div>
</CaseTabs>
