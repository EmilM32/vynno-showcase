<script lang="ts">
	import SessionPath from '$lib/components/SessionPath.svelte';

	const BOUNDARY_ROWS = [
		{
			area: 'UI & Design System',
			frontend: 'Svelte 5 runes, Tailwind v4 tokens, closed primitives, Storybook',
			api: '—'
		},
		{
			area: 'Routing & i18n',
			frontend: 'SvelteKit file routes (/timer, /logs, /insights, …), Paraglide EN/PL',
			api: '/v1 JSON endpoints, /healthz, /readyz, generated /openapi.json'
		},
		{
			area: 'Session Rules',
			frontend: 'Optimistic display, client-side week & chart aggregates',
			api: 'Single active session invariant, hand-written validation, Postgres transactions'
		},
		{
			area: 'Auth & Security',
			frontend: 'Same-origin /v1 proxy, credentials: include, zero token storage',
			api: 'HttpOnly cookie vynno_session, remember-me, optional Bearer for curl/tests'
		},
		{
			area: 'Persistence & Mail',
			frontend: 'None (stateless UI server)',
			api: 'PostgreSQL, goose migrations on boot, sqlc queries, SMTP / Mailpit'
		}
	];

	const ADRS = [
		{
			id: 'API · ADR-0008',
			title: 'HttpOnly Cookie Authentication',
			summary:
				'Browser sessions use an HttpOnly cookie (vynno_session) proxied same-origin — never a token returned in JSON or saved in localStorage.',
			url: 'https://github.com/EmilM32/vynno-api/blob/main/docs/adr/0008-authentication.md'
		},
		{
			id: 'FE · ADR-0014',
			title: 'Local Production SPA over Caddy',
			summary:
				'No cloud host for personal focus data. Daily driver runs on loopback behind Caddy TLS at https://vynno.localhost, isolated from Vite dev and e2e builds.',
			url: 'https://github.com/EmilM32/vynno/blob/main/docs/adr/0014-local-production-spa.md'
		},
		{
			id: 'FE · ADR-0017',
			title: 'Closed UI Primitives',
			summary:
				'All buttons, inputs, selects, and icons route through ui/*.svelte. A Vitest guard rejects raw controls and hardcoded colors.',
			url: 'https://github.com/EmilM32/vynno/blob/main/docs/adr/0017-ui-primitives.md'
		},
		{
			id: 'FE · ADR-0008',
			title: 'Six Named Semantic Themes',
			summary:
				'Dark, Deep Dark, Ember, Zen, Light, and Newsprint swap only CSS custom properties — layout, typography, and primitives stay identical.',
			url: 'https://github.com/EmilM32/vynno/blob/main/docs/adr/0008-named-themes.md'
		},
		{
			id: 'FE · ADR-0020',
			title: 'Local Operator Logs',
			summary:
				'Structured JSON operator logs separate from product activity logs, inspected via ./scripts/status and ./scripts/logs.',
			url: 'https://github.com/EmilM32/vynno/blob/main/docs/adr/0020-local-operator-logs.md'
		}
	];

	const DIAGRAMS = [
		{
			slug: 'runtime',
			title: 'Runtime Topology',
			subtitle: 'Caddy, adapter-node, Go API, Postgres, and local playground isolation',
			thumb: '/images/diagrams/runtime.webp',
			href: '/diagrams/runtime.html'
		},
		{
			slug: 'start-session',
			title: 'Start Session Sequence',
			subtitle: 'End-to-end request path from button press through /v1 proxy to Postgres',
			thumb: '/images/diagrams/start-session.webp',
			href: '/diagrams/start-session.html'
		},
		{
			slug: 'session-lifecycle',
			title: 'Session Lifecycle State Machine',
			subtitle: 'Server-enforced invariants, single open session, and conflict handling',
			thumb: '/images/diagrams/session-lifecycle.webp',
			href: '/diagrams/session-lifecycle.html'
		},
		{
			slug: 'insights-data',
			title: 'Insights Data Flow',
			subtitle: 'How raw session rows transform into weekly timelines and daily totals',
			thumb: '/images/diagrams/insights-data.webp',
			href: '/diagrams/insights-data.html'
		},
		{
			slug: 'write-first',
			title: 'Write-First Workflow',
			subtitle: 'Contract, ADRs, plans, agent execution, and automated verification gates',
			thumb: '/images/diagrams/write-first.webp',
			href: '/diagrams/write-first.html'
		}
	];
</script>

<svelte:head>
	<title>Architecture &amp; MCP — Vynno Case Study</title>
	<meta
		name="description"
		content="Two repositories, one contract, one machine: Vynno's SvelteKit + Go + PostgreSQL runtime, local read-only MCP, ADRs, and interactive architecture diagrams."
	/>
</svelte:head>

<!-- Header -->
<section class="border-b border-outline-variant">
	<div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
		<div class="max-w-3xl space-y-4">
			<p class="font-mono text-xs uppercase tracking-wider text-primary">Architecture</p>
			<h1 class="text-4xl font-[550] leading-[1.06] tracking-[-0.045em] text-balance text-on-surface sm:text-5xl lg:text-6xl">
				Two repositories. One contract. One machine.
			</h1>
			<p class="text-base leading-relaxed text-on-surface-variant sm:text-lg">
				I run the SvelteKit frontend and the Go API on the same machine. The API owns the
				session rules. The frontend turns those sessions into a picture of my week.
			</p>
		</div>
	</div>
</section>

<div class="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
	<SessionPath />
	<a href="/diagrams/start-session.html" target="_blank" rel="noreferrer" class="focus-ring mt-5 inline-block py-3 text-sm text-primary hover:underline">
		Full sequence diagram <span aria-hidden="true" class="inline-block -rotate-45">→</span>
	</a>
</div>

<!-- Runtime Path -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="runtime-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">01 · Runtime Path</p>
		<h2 id="runtime-heading" class="text-headline-lg text-on-surface">
			Daily driver vs. isolated playground
		</h2>
		<p class="text-body-md text-on-surface-variant">
			Because Vynno is both a daily tool and an AI engineering playground, production and development
			never share ports, build directories, or databases.
			<a
				href="/run"
				class="focus-ring font-mono text-xs text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
			>
				See the local setup guide →
			</a>
		</p>
	</div>

	<div class="mt-6 grid gap-4 md:grid-cols-2">
		<div class="rounded-lg border border-outline-variant bg-surface-container p-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="font-mono text-xs font-medium text-secondary">Daily Production</span>
				<span class="font-mono text-[11px] text-on-surface-variant">https://vynno.localhost</span>
			</div>
			<ul class="mt-4 space-y-2.5 font-mono text-xs text-on-surface-variant">
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere] border-b border-outline-variant/60 pb-2">
					<span>TLS / Reverse Proxy</span>
					<span class="text-on-surface">Caddy (:80 / :443, HTTP/2+3)</span>
				</li>
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere] border-b border-outline-variant/60 pb-2">
					<span>SPA Process</span>
					<span class="text-on-surface">adapter-node (127.0.0.1:27180)</span>
				</li>
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere] border-b border-outline-variant/60 pb-2">
					<span>API Process</span>
					<span class="text-on-surface">bin/vynno-api (:27182)</span>
				</li>
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere]">
					<span>Database</span>
					<span class="text-on-surface">PostgreSQL → vynno (protected)</span>
				</li>
			</ul>
		</div>

		<div class="rounded-lg border border-outline-variant bg-surface-container p-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="font-mono text-xs font-medium text-primary">Dev &amp; E2E Playground</span>
				<span class="font-mono text-[11px] text-on-surface-variant">Vite + Playwright</span>
			</div>
			<ul class="mt-4 space-y-2.5 font-mono text-xs text-on-surface-variant">
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere] border-b border-outline-variant/60 pb-2">
					<span>Dev Server</span>
					<span class="text-on-surface">Vite dev (isolated .env.development)</span>
				</li>
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere] border-b border-outline-variant/60 pb-2">
					<span>E2E Build Dir</span>
					<span class="text-on-surface">.svelte-kit/e2e-build (never build/)</span>
				</li>
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere] border-b border-outline-variant/60 pb-2">
					<span>Playground API</span>
					<span class="text-on-surface">./scripts/dev (:8081 + Mailpit)</span>
				</li>
				<li class="flex justify-between gap-3 [overflow-wrap:anywhere]">
					<span>Database</span>
					<span class="text-on-surface">PostgreSQL → vynno_dev (resettable)</span>
				</li>
			</ul>
		</div>
	</div>
</section>

<!-- Frontend / API Boundary -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="boundary-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">02 · Ownership Boundary</p>
		<h2 id="boundary-heading" class="text-headline-lg text-on-surface">
			How the UI and API divide the work
		</h2>
		<p class="text-body-md text-on-surface-variant">
			Every wire change starts in <code class="font-mono text-xs text-on-surface">vynno-api/docs/api-contract.md</code>.
			OpenAPI is generated directly from Go route registration (<code class="font-mono text-xs text-on-surface">Server.route(...)</code>),
			and <code class="font-mono text-xs text-on-surface">scripts/sync-contract --check</code> prevents frontend drift.
		</p>
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex (Allow keyboard scrolling of the wide table.) -->
	<div
		role="region"
		aria-label="Frontend and API responsibilities"
		tabindex="0"
		class="focus-ring mt-6 overflow-x-auto rounded-lg border border-outline-variant bg-surface-container"
	>
		<table class="w-full min-w-[600px] border-collapse text-left text-sm">
			<thead>
				<tr class="border-b border-outline-variant bg-surface-container-low font-mono text-xs uppercase tracking-wider text-on-surface-variant">
					<th class="px-4 py-3">Layer</th>
					<th class="px-4 py-3">vynno (Frontend)</th>
					<th class="px-4 py-3">vynno-api (Backend)</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-outline-variant">
				{#each BOUNDARY_ROWS as row (row.area)}
					<tr>
						<td class="px-4 py-3 font-mono text-xs font-medium text-on-surface">{row.area}</td>
						<td class="px-4 py-3 text-xs text-on-surface-variant">{row.frontend}</td>
						<td class="px-4 py-3 text-xs text-on-surface-variant">{row.api}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<!-- Local Read-Only MCP -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="mcp-heading">
	<div class="rounded-lg border border-outline-variant bg-surface-container p-6">
		<div class="grid gap-6 lg:grid-cols-12">
			<div class="space-y-3 lg:col-span-7">
				<p class="font-mono text-xs uppercase tracking-wider text-secondary">
					03 · Local Read-Only MCP
				</p>
				<h2 id="mcp-heading" class="text-headline-lg text-on-surface">
					Read the hours without opening SQL
				</h2>
				<p class="text-body-md text-on-surface-variant">
					Alongside the web UI, a local Model Context Protocol server exposes a narrow, read-only
					window into one account’s session history. An AI assistant can summarize a week, spot
					context-switching patterns, or compare projects — without direct database credentials or
					mutation rights.
				</p>
			</div>
			<div class="flex flex-col justify-center lg:col-span-5">
				<div class="rounded-md border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs">
					<div class="text-on-surface-variant">// Example agent query over local MCP</div>
					<div class="mt-2 text-primary">"How many hours went into Identity vs API Contract this week?"</div>
					<div class="mt-3 border-t border-outline-variant pt-2.5 text-on-surface-variant">
						→ MCP reads scoped /v1 history<br />
						→ Zero write tools exposed<br />
						→ Never leaves localhost
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Selected ADRs -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="adr-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">04 · Decisions That Stuck</p>
		<h2 id="adr-heading" class="text-headline-lg text-on-surface">
			Selected Architecture Decision Records
		</h2>
		<p class="text-body-md text-on-surface-variant">
			18 ADRs live across both repositories so humans and AI agents share the same context for why
			the system is shaped this way.
		</p>
	</div>

	<div class="mt-6 divide-y divide-outline-variant/60 border-y border-outline-variant/60">
		{#each ADRS as adr (adr.id + adr.title)}
			<a
				href={adr.url}
				target="_blank"
				rel="noreferrer"
				class="focus-ring group grid gap-2 py-5 sm:grid-cols-[1fr_2fr] sm:gap-8"
			>
				<div>
					<div class="font-mono text-xs text-primary">{adr.id}</div>
					<h3 class="mt-1.5 text-base font-medium group-hover:text-primary">{adr.title}
						<span aria-hidden="true" class="inline-block -rotate-45">→</span>
					</h3>
				</div>
				<p class="text-sm leading-relaxed text-on-surface-variant">{adr.summary}</p>
			</a>
		{/each}
	</div>
</section>

<!-- Interactive Diagrams -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="diagrams-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">
			05 · Interactive Diagrams
		</p>
		<h2 id="diagrams-heading" class="text-headline-lg text-on-surface">
			Explore the system diagrams
		</h2>
		<p class="text-body-md text-on-surface-variant">
			Generated from JSON sources with <code class="font-mono text-xs text-on-surface">archify</code>.
			Each opens as a standalone interactive SVG viewer with zoom, pan, and trace motion.
		</p>
	</div>

	<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each DIAGRAMS as diagram (diagram.slug)}
			<a
				href={diagram.href}
				target="_blank"
				rel="noreferrer"
				class="focus-ring group flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container transition-colors hover:border-outline"
			>
				<div class="aspect-[16/10] overflow-hidden border-b border-outline-variant bg-surface-container-lowest">
					<img
						src={diagram.thumb}
						alt="{diagram.title} diagram preview"
						loading="lazy"
						class="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.02]"
					/>
				</div>
				<div class="flex flex-1 flex-col justify-between p-4">
					<div>
						<h3 class="text-sm font-semibold text-on-surface group-hover:text-primary">
							{diagram.title}
						</h3>
						<p class="mt-1 text-xs text-on-surface-variant">{diagram.subtitle}</p>
					</div>
					<div class="mt-3 font-mono text-xs text-primary">Open interactive diagram <span aria-hidden="true" class="inline-block -rotate-45">→</span></div>
				</div>
			</a>
		{/each}
	</div>
</section>
