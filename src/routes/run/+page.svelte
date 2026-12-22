<script lang="ts">
	import { page } from '$app/state';
	import CaseTabs from '$lib/components/CaseTabs.svelte';
	import CodeBlock from '$lib/components/CodeBlock.svelte';
	import AgentSetup from '$lib/components/AgentSetup.svelte';
	import { modes, prerequisites, setup, type Mode } from '$lib/setup';

	let mode = $state<Mode>('prod');
	const requirements = $derived(prerequisites.filter((item) => mode === 'prod' || !item.productionOnly));

	const wrapperInstallSnippet = $derived(
		`# From inside vynno-workspace/ (next to vynno-api/ and vynno/)
mkdir -p vynno-prod && cd vynno-prod
curl -fsSL ${page.url.origin}/scripts/vynno -o vynno
chmod +x vynno`
	);

	const WRAPPER_USAGE_SNIPPET = `./vynno start              # API (waits for /healthz) then UI (Node + Caddy)
./vynno status             # Checks /healthz, /readyz, and https://vynno.localhost/
./vynno stop               # Stops UI then API (Postgres stays up)
./vynno stop --postgres    # Also stops Docker Compose containers (volume kept)`;

	const ENV_DEFAULTS = [
		{
			file: 'vynno-api/.env',
			keys: 'ADDR=127.0.0.1:27182 · DATABASE_URL=…/vynno · SPA_ORIGIN=…,https://vynno.localhost · COOKIE_SECURE=true · MAIL_MODE=smtp (127.0.0.1:1025)'
		},
		{
			file: 'vynno/.env',
			keys: 'PUBLIC_API_BASE=/v1 · BODY_SIZE_LIMIT=2M'
		},
		{
			file: 'vynno/.env.production',
			keys: 'API_ORIGIN=http://localhost:27182 · ORIGIN=https://vynno.localhost · HOST=127.0.0.1 · PORT=27180'
		},
		{
			file: 'vynno/.env.development',
			keys: 'API_ORIGIN=http://localhost:8081 (used by Vite & Playwright only)'
		}
	];

	const ENDPOINTS = [
		{
			service: 'Daily App (HTTPS)',
			url: 'https://vynno.localhost',
			note: 'Bookmark this origin. Caddy terminates TLS (:443) and proxies to Node (:27180).'
		},
		{
			service: 'Mailpit Inbox',
			url: 'http://127.0.0.1:8025',
			note: 'Local SMTP catcher (:1025). Registration and password-reset 6-digit codes land here.'
		},
		{
			service: 'API Health & Ready',
			url: 'http://127.0.0.1:27182/healthz',
			note: '/healthz checks the Go process; /readyz pings PostgreSQL (200 {"status":"ok"}).'
		},
		{
			service: 'Operator Swagger UI',
			url: 'http://vynno.localhost:27182/swagger/',
			note: 'Generated from Go route registration. Served over HTTP on the API port.'
		}
	];

	const GOTCHAS = [
		{
			title: 'Browser shows a TLS certificate warning',
			fix: 'Run ./scripts/trust-caddy inside vynno once after the first HTTPS start, then restart Chrome so it picks up Caddy Local Authority from the system keychain.'
		},
		{
			title: 'Login does not stick after signing in',
			fix: 'Always open https://vynno.localhost — not http://, localhost, or :27180. Production sets COOKIE_SECURE=true and origin-exact CSRF checks.'
		},
		{
			title: 'Rebuilding after pulling UI changes',
			fix: 'Stop the UI first (./vynno stop or ./scripts/stop), run ./scripts/build, then start again. scripts/build refuses to overwrite build/ while Node is serving it.'
		},
		{
			title: 'Protecting your local database',
			fix: 'Never run docker compose down -v in vynno-api — that deletes the named Postgres volume. Use ./scripts/stop --postgres (or ./scripts/backup) instead.'
		}
	];
</script>

<svelte:head>
	<title>Run Locally — Vynno Case Study</title>
	<meta
		name="description"
		content="Step-by-step guide to running Vynno locally over HTTPS with Caddy, Go, PostgreSQL, and Mailpit — plus a one-command wrapper script and quick dev mode."
	/>
</svelte:head>

<!-- Header -->
<section>
	<div class="mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6 sm:pt-16">
		<div class="max-w-3xl space-y-4">
			<p class="font-mono text-xs uppercase tracking-wider text-primary">Run Locally</p>
			<h1 class="text-4xl font-[550] leading-[1.06] tracking-[-0.045em] text-balance text-on-surface sm:text-5xl lg:text-6xl">
				Run Vynno on your own machine.
			</h1>
			<p class="text-base leading-relaxed text-on-surface-variant sm:text-lg">
				Use local HTTPS for daily sessions or try the playground with a separate database.
			</p>
		</div>
	</div>
</section>

<div class="mx-auto max-w-6xl px-4 sm:px-6">
	<CaseTabs label="Run mode" items={modes} bind:value={mode}>
		{#key mode}
			<AgentSetup {mode} />
		{/key}

		<!-- Prerequisites -->
		<section class="pt-10" aria-labelledby="prereqs-heading">
			<div class="max-w-2xl space-y-2">
				<p class="font-mono text-xs uppercase tracking-wider text-primary">01 · Prerequisites</p>
				<h2 id="prereqs-heading" class="text-headline-lg text-on-surface">What you need installed</h2>
				<p class="text-body-md text-on-surface-variant">
					No <code class="font-mono text-xs text-on-surface">/etc/hosts</code> edits are needed:
					<code class="font-mono text-xs text-on-surface">*.localhost</code> resolves to loopback by
					specification (RFC 6761).
				</p>
			</div>

			<div class="mt-7 grid gap-6 sm:grid-cols-2 {mode === 'prod' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}">
				{#each requirements as item (item.name)}
					<div class="border-t border-outline-variant/70 pt-4">
						<div class="text-base font-medium text-on-surface">{item.name}</div>
						<p class="mt-2 text-sm leading-relaxed text-on-surface-variant">{item.detail}</p>
					</div>
				{/each}
			</div>
		</section>

		{@render walkthrough()}
	</CaseTabs>
</div>

{#snippet walkthrough()}
	<!-- Manual setup -->
	<section class="pt-14" aria-labelledby="setup-heading">
		<div class="mb-6">
			<div class="max-w-2xl space-y-2">
				<p class="font-mono text-xs uppercase tracking-wider text-primary">02 · Setup Guide</p>
				<h2 id="setup-heading" class="text-headline-lg text-on-surface">
					Step-by-step walkthrough
				</h2>
				<p class="text-body-md text-on-surface-variant">
					After cloning, run each block from <code class="font-mono text-xs text-on-surface">vynno-workspace</code>,
					the directory containing both repositories.
				</p>
			</div>
		</div>
		{#if mode === 'prod'}
			<div class="space-y-8">
				<!-- Step 1 -->
				<div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
					<div class="space-y-1.5 lg:col-span-4">
						<div class="font-mono text-xs text-secondary">Step 1</div>
						<h3 class="text-sm font-semibold text-on-surface">Clone both repositories</h3>
						<p class="text-xs leading-relaxed text-on-surface-variant">
							Keep <code class="font-mono text-on-surface">vynno-api</code> and
							<code class="font-mono text-on-surface">vynno</code> as sibling folders so the helper
							scripts can find each other.
						</p>
					</div>
					<div class="lg:col-span-8">
						<CodeBlock label="Clone sibling repos" code={setup.clone} />
					</div>
				</div>

				<!-- Step 2 -->
				<div class="grid grid-cols-1 gap-4 border-t border-outline-variant/60 pt-8 lg:grid-cols-12">
					<div class="space-y-1.5 lg:col-span-4">
						<div class="font-mono text-xs text-secondary">Step 2</div>
						<h3 class="text-sm font-semibold text-on-surface">Copy the environment templates</h3>
						<p class="text-xs leading-relaxed text-on-surface-variant">
							The example files come pre-configured for <code class="font-mono text-on-surface">https://vynno.localhost</code>,
							loopback ports (<code class="font-mono text-on-surface">:27180</code> /
							<code class="font-mono text-on-surface">:27182</code>), and local Mailpit SMTP. You only
							need to copy them once.
						</p>
					</div>
					<div class="space-y-4 lg:col-span-8">
						<CodeBlock label="Initialize .env files" code={setup.env.prod} />
						<div class="border-t border-outline-variant/70 pt-4">
							<div class="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
								Defaults included in the templates
							</div>
							<dl class="mt-3 space-y-2.5 text-xs [overflow-wrap:anywhere]">
								{#each ENV_DEFAULTS as row (row.file)}
									<div class="grid gap-1 sm:grid-cols-12 sm:gap-3">
										<dt class="font-mono font-medium text-on-surface sm:col-span-4">{row.file}</dt>
										<dd class="font-mono text-[11px] text-on-surface-variant sm:col-span-8">
											{row.keys}
										</dd>
									</div>
								{/each}
							</dl>
						</div>
					</div>
				</div>

				<!-- Step 3 -->
				<div class="grid grid-cols-1 gap-4 border-t border-outline-variant/60 pt-8 lg:grid-cols-12">
					<div class="space-y-1.5 lg:col-span-4">
						<div class="font-mono text-xs text-secondary">Step 3</div>
						<h3 class="text-sm font-semibold text-on-surface">Build both applications</h3>
						<p class="text-xs leading-relaxed text-on-surface-variant">
							Start scripts launch pre-built artifacts and never rebuild automatically. Re-run
							<code class="font-mono text-on-surface">./scripts/build</code> whenever you pull new commits.
						</p>
					</div>
					<div class="lg:col-span-8">
						<CodeBlock label="One-time build" code={setup.build} />
					</div>
				</div>

				<!-- Step 4 -->
				<div class="grid grid-cols-1 gap-4 border-t border-outline-variant/60 pt-8 lg:grid-cols-12">
					<div class="space-y-1.5 lg:col-span-4">
						<div class="font-mono text-xs text-secondary">Step 4</div>
						<h3 class="text-sm font-semibold text-on-surface">Start the stack &amp; trust Caddy</h3>
						<p class="text-xs leading-relaxed text-on-surface-variant">
							API starts first (Docker Postgres + Mailpit + Go binary), then UI (Node + Caddy on
							ports 80/443). On macOS, Caddy prompts for <code class="font-mono text-on-surface">sudo</code>
							to bind privileged ports.
						</p>
					</div>
					<div class="space-y-3 lg:col-span-8">
						<CodeBlock label="Start API, then UI" code={[setup.startApi, setup.startUi].join('\n')} />
						<CodeBlock label="First start on macOS only · Trust Caddy’s local CA" code={setup.trust} />
						<CodeBlock label="Stop when done" code={setup.stop} />
					</div>
				</div>

				<!-- Step 5 -->
				<div class="grid grid-cols-1 gap-4 border-t border-outline-variant/60 pt-8 lg:grid-cols-12">
					<div class="space-y-1.5 lg:col-span-4">
						<div class="font-mono text-xs text-secondary">Step 5</div>
						<h3 class="text-sm font-semibold text-on-surface">Register your first account</h3>
						<p class="text-xs leading-relaxed text-on-surface-variant">
							The production database <code class="font-mono text-on-surface">vynno</code> starts
							empty (no seeded user).
						</p>
					</div>
					<div class="lg:col-span-8">
						<div class="rounded-lg border border-outline-variant bg-surface-container p-5 text-xs leading-relaxed text-on-surface-variant">
							<ol class="list-decimal space-y-2 pl-4">
								<li>
									Open <code class="font-mono text-on-surface">https://vynno.localhost</code> and switch
									to the <strong class="text-on-surface">Register</strong> tab.
								</li>
								<li>
									Enter your email and request a confirmation code. Outbound mail goes to the local
									<strong class="text-on-surface">Mailpit</strong> container started by Docker Compose.
								</li>
								<li>
									Open <code class="font-mono text-on-surface">http://127.0.0.1:8025</code>, copy the
									6-digit code from the inbox, and finish creating your account.
								</li>
							</ol>
						</div>
					</div>
				</div>
			</div>
		{:else}
			<div class="space-y-8">
				<div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
					<div class="space-y-1.5 lg:col-span-4">
						<div class="font-mono text-xs text-primary">Step 1</div>
						<h3 class="text-sm font-semibold text-on-surface">Clone &amp; copy dev env files</h3>
						<p class="text-xs leading-relaxed text-on-surface-variant">
							No Caddy and no <code class="font-mono text-on-surface">sudo</code> needed.
							<code class="font-mono text-on-surface">./scripts/dev</code> automatically targets
							<code class="font-mono text-on-surface">vynno_dev</code> on port
							<code class="font-mono text-on-surface">:8081</code> with
							<code class="font-mono text-on-surface">COOKIE_SECURE=false</code>.
						</p>
					</div>
					<div class="space-y-3 lg:col-span-8">
						<CodeBlock label="Clone sibling repos" code={setup.clone} />
						<CodeBlock label="Copy dev templates" code={setup.env.dev} />
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 border-t border-outline-variant/60 pt-8 lg:grid-cols-12">
					<div class="space-y-1.5 lg:col-span-4">
						<div class="font-mono text-xs text-primary">Step 2</div>
						<h3 class="text-sm font-semibold text-on-surface">Run playground API &amp; Vite</h3>
						<p class="text-xs leading-relaxed text-on-surface-variant">
							Use separate terminals for the API and Vite. To load optional demo data, run
							<code class="font-mono text-on-surface">{setup.seed}</code> before starting the API.
							<strong class="text-on-surface">This erases existing playground data.</strong>
						</p>
					</div>
					<div class="space-y-3 lg:col-span-8">
						<CodeBlock label="Terminal 1 · API on port 8081" code={setup.devApi} />
						<CodeBlock label="Terminal 2 · Vite" code={setup.devUi} />
					</div>
				</div>
			</div>
		{/if}
	</section>
{/snippet}

<!-- One-command wrapper script -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="wrapper-heading">
	<div class="rounded-lg border border-outline-variant bg-surface-container p-6">
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
			<div class="space-y-3 lg:col-span-5">
				<p class="font-mono text-xs uppercase tracking-wider text-secondary">
					03 · Daily Operator Script
				</p>
				<h2 id="wrapper-heading" class="text-headline-lg text-on-surface">
					One command for both repos
				</h2>
				<p class="text-body-md text-on-surface-variant">
					Instead of starting <code class="font-mono text-xs text-on-surface">vynno-api</code> and
					<code class="font-mono text-xs text-on-surface">vynno</code> separately every morning, drop
					the <code class="font-mono text-xs text-on-surface">./vynno</code> wrapper script into a
					sibling folder. It starts the API, waits for <code class="font-mono text-xs text-on-surface">/healthz</code>,
					launches Node + Caddy, and prints a unified status check.
				</p>
				<div class="pt-2">
					<a
						href="/scripts/vynno"
						download="vynno"
						class="focus-ring press inline-flex min-h-[40px] items-center gap-2 rounded-md border border-outline-variant bg-surface-container-high px-3.5 font-mono text-xs font-medium text-on-surface transition-colors hover:border-outline"
					>
						<span>Download ./vynno script</span>
						<span aria-hidden="true">↓</span>
					</a>
				</div>
			</div>

			<div class="space-y-3 lg:col-span-7">
				<CodeBlock label="Install wrapper next to both repos" code={wrapperInstallSnippet} />
				<CodeBlock label="Daily commands" code={WRAPPER_USAGE_SNIPPET} />
			</div>
		</div>
	</div>
</section>

<!-- Ports, Health & Troubleshooting -->
<section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-labelledby="health-heading">
	<div class="max-w-2xl space-y-2">
		<p class="font-mono text-xs uppercase tracking-wider text-primary">
			04 · Ports &amp; Troubleshooting
		</p>
		<h2 id="health-heading" class="text-headline-lg text-on-surface">
			Quick reference
		</h2>
		<p class="text-body-md text-on-surface-variant">
			Every local production endpoint and the four things most likely to trip you up on day one.
		</p>
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex (Allow keyboard scrolling of the wide table.) -->
	<div
		role="region"
		aria-label="Local service endpoints"
		tabindex="0"
		class="focus-ring mt-6 overflow-x-auto rounded-lg border border-outline-variant bg-surface-container"
	>
		<table class="w-full min-w-[600px] border-collapse text-left text-sm">
			<thead>
				<tr
					class="border-b border-outline-variant bg-surface-container-low font-mono text-xs uppercase tracking-wider text-on-surface-variant"
				>
					<th class="px-4 py-3">Service</th>
					<th class="px-4 py-3">URL</th>
					<th class="px-4 py-3">Notes</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-outline-variant">
				{#each ENDPOINTS as ep (ep.service)}
					<tr>
						<td class="px-4 py-3 font-mono text-xs font-medium text-on-surface">{ep.service}</td>
						<td class="px-4 py-3 font-mono text-xs text-primary">{ep.url}</td>
						<td class="px-4 py-3 text-xs text-on-surface-variant">{ep.note}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="mt-6 grid gap-4 md:grid-cols-2">
		{#each GOTCHAS as item (item.title)}
			<div class="border-t border-outline-variant/70 pt-4">
				<h3 class="text-base font-medium text-on-surface">{item.title}</h3>
				<p class="mt-2 text-sm leading-relaxed text-on-surface-variant">{item.fix}</p>
			</div>
		{/each}
	</div>
</section>
