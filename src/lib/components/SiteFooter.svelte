<script lang="ts">
	import BrandMark from './BrandMark.svelte';
</script>

<footer class="mt-24 border-t border-outline-variant bg-surface-container-lowest">
	<div class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
		<div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
			<div class="space-y-2.5 lg:col-span-2">
				<div class="flex items-center gap-2">
					<BrandMark class="size-5 text-primary" />
					<span class="text-sm font-semibold text-on-surface" translate="no">Vynno</span>
					<span class="font-mono text-xs text-on-surface-variant">/ˈvɪn.oʊ/</span>
				</div>
				<p class="max-w-md text-body-md text-on-surface-variant">
					Where the hours went. A local-first focus timer built with SvelteKit, Go, PostgreSQL, and
					AI agents under explicit engineering guardrails.
				</p>
			</div>

			<div class="space-y-2">
				<div class="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
					Showcase
				</div>
				<ul class="space-y-1.5 text-sm text-on-surface-variant">
					<li><a href="/" class="hover:text-on-surface">Overview</a></li>
					<li><a href="/architecture" class="hover:text-on-surface">Architecture &amp; MCP</a></li>
					<li><a href="/lab" class="hover:text-on-surface">AI Engineering Lab</a></li>
					<li><a href="/run" class="hover:text-on-surface">Run Locally</a></li>
				</ul>
			</div>

			<div class="space-y-2">
				<div class="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
					Repositories
				</div>
				<ul class="space-y-1.5 text-sm text-on-surface-variant">
					<li>
						<a
							href="https://github.com/EmilM32/vynno"
							target="_blank"
							rel="noreferrer"
							class="hover:text-on-surface"
						>
							EmilM32/vynno (Frontend)
						</a>
					</li>
					<li>
						<a
							href="https://github.com/EmilM32/vynno-api"
							target="_blank"
							rel="noreferrer"
							class="hover:text-on-surface"
						>
							EmilM32/vynno-api (Go API)
						</a>
					</li>
					<li>
						<a
							href="https://github.com/EmilM32/vynno-api/blob/main/docs/api-contract.md"
							target="_blank"
							rel="noreferrer"
							class="hover:text-on-surface"
						>
							API Contract
						</a>
					</li>
				</ul>
			</div>
		</div>

		<div
			class="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant pt-5 font-mono text-xs text-on-surface-variant"
		>
			<span>Side project by Emil Majer · SvelteKit + Go + PostgreSQL</span>
		</div>
	</div>
</footer>
