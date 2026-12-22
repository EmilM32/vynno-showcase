<script lang="ts" generics="T extends string">
	import type { Snippet } from 'svelte';

	let {
		label,
		items,
		value = $bindable(),
		children
	}: {
		label: string;
		items: readonly { id: T; label: string }[];
		value: T;
		children: Snippet;
	} = $props();

	const id = $props.id();

	function selectWithKeyboard(event: KeyboardEvent, index: number) {
		const next = {
			ArrowRight: (index + 1) % items.length,
			ArrowLeft: (index + items.length - 1) % items.length,
			Home: 0,
			End: items.length - 1
		}[event.key];
		if (next === undefined) return;
		event.preventDefault();
		value = items[next].id;
		document.getElementById(id + '-' + value)?.focus();
	}
</script>

<div class="view-switch" role="tablist" aria-label={label}>
	{#each items as item, i (item.id)}
		<button
			type="button"
			id="{id}-{item.id}"
			class="focus-ring"
			role="tab"
			aria-selected={item.id === value}
			aria-controls="{id}-panel"
			tabindex={item.id === value ? 0 : -1}
			onclick={() => (value = item.id)}
			onkeydown={(event) => selectWithKeyboard(event, i)}
		>
			{item.label}
		</button>
	{/each}
</div>

<div role="tabpanel" id="{id}-panel" aria-labelledby="{id}-{value}" class="mt-6">
	{@render children()}
</div>
