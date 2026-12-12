<script lang="ts">
	import HeadsUp from '#lib/components/HeadsUp.svelte';
	import Threeway from '#lib/components/Threeway.svelte';

	type TabId = 'headsup' | 'threeway';

	const TABS: { id: TabId; label: string }[] = [
		{ id: 'headsup', label: 'Heads-up' },
		{ id: 'threeway', label: 'Three-way' }
	];

	let active = $state<TabId>('headsup');
	// Mount the three-way solver lazily on first selection so landing on the
	// page doesn't load its larger WASM module or spin up a worker until asked.
	// Once mounted, keep both panels alive (hiding the inactive one) so switching
	// tabs preserves inputs and avoids re-running the heavier three-way solve.
	let threewayMounted = $state(false);

	function select(id: TabId) {
		active = id;
		if (id === 'threeway') {
			threewayMounted = true;
		}
	}

	function onKeyDown(event: KeyboardEvent, index: number) {
		let nextIndex: number;
		switch (event.key) {
			case 'ArrowRight':
				nextIndex = (index + 1) % TABS.length;
				break;
			case 'ArrowLeft':
				nextIndex = (index - 1 + TABS.length) % TABS.length;
				break;
			case 'Home':
				nextIndex = 0;
				break;
			case 'End':
				nextIndex = TABS.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
		const nextId = TABS[nextIndex].id;
		select(nextId);
		const tablist = (event.currentTarget as HTMLElement).parentElement;
		tablist?.querySelector<HTMLButtonElement>(`#tab-${nextId}`)?.focus();
	}
</script>

<div class="solver-tabs">
	<div class="tablist" role="tablist" aria-label="Solver mode">
		{#each TABS as tab, i (tab.id)}
			<button
				type="button"
				role="tab"
				id="tab-{tab.id}"
				aria-selected={active === tab.id}
				aria-controls="panel-{tab.id}"
				tabindex={active === tab.id ? 0 : -1}
				class="tab"
				class:active={active === tab.id}
				onclick={() => select(tab.id)}
				onkeydown={(e) => onKeyDown(e, i)}
			>
				{tab.label}
			</button>
		{/each}
	</div>

	<div
		role="tabpanel"
		id="panel-headsup"
		aria-labelledby="tab-headsup"
		hidden={active !== 'headsup'}
	>
		<HeadsUp />
	</div>

	{#if threewayMounted}
		<div
			role="tabpanel"
			id="panel-threeway"
			aria-labelledby="tab-threeway"
			hidden={active !== 'threeway'}
		>
			<Threeway />
		</div>
	{/if}
</div>

<style>
	.tablist {
		display: flex;
		justify-content: center;
		gap: var(--space-6);
		border-bottom: 1px solid var(--hairline);
		margin-bottom: var(--space-2);
	}

	.tab {
		appearance: none;
		background: none;
		border: none;
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
		padding: var(--space-2) var(--space-3);
		font-family: var(--font-mono);
		font-size: var(--text-base);
		color: var(--muted);
		cursor: pointer;
		transition:
			color 0.15s,
			border-color 0.15s;
	}

	.tab:hover {
		color: var(--link);
	}

	.tab.active {
		color: var(--ink);
		border-bottom-color: var(--accent);
	}

	.tab:focus-visible {
		outline: 2px solid var(--link);
		outline-offset: 2px;
		border-radius: var(--space-1);
	}
</style>
