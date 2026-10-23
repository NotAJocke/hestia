<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import BarcodeScanner from '$lib/components/barcode-scanner.svelte';
	import { daysUntil, expiryLabel } from '$lib/expiry';
	import { toast } from 'svelte-sonner';
	import ScanBarcode from '@lucide/svelte/icons/scan-barcode';

	let { data }: PageProps = $props();

	let exactIds = $state(new Set<number>());
	let name = $state('');
	let scanning = $state(false);

	async function lookup(code: string) {
		const t = toast.loading('Looking up barcode…');
		try {
			const res = await fetch(`/api/barcode/${code}`, { signal: AbortSignal.timeout(10000) });
			if (!res.ok) {
				toast.error(res.status === 404 ? 'No product found for that barcode' : 'Lookup failed', {
					id: t
				});
				return;
			}
			const product: { name: string; brand: string | null } = await res.json();
			name = product.brand ? `${product.brand} ${product.name}` : product.name;
			toast.success(`Found ${product.name}`, { id: t });
		} catch {
			toast.error('Lookup failed — check your connection', { id: t });
		}
	}

	function toggleExact(id: number) {
		const next = new Set(exactIds);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		exactIds = next;
	}
</script>

<div class="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6">
	<header class="mb-4">
		<h1 class="text-2xl font-semibold tracking-tight">Hestia</h1>
		<p class="text-sm text-muted-foreground">
			{data.items.length}
			{data.items.length === 1 ? 'item' : 'items'} in stock
		</p>
	</header>

	<form
		action="?/add"
		method="POST"
		use:enhance={({ formElement, formData }) => {
			const submitted = String(formData.get('name'));
			return async ({ result, update }) => {
				await update();
				if (result.type === 'success') {
					toast.success(`Added ${submitted}`);
					formElement.reset();
					name = '';
				}
			};
		}}
		class="rounded-xl border bg-card p-4 shadow-sm"
	>
		<div class="flex flex-col gap-2">
			<div class="flex gap-2">
				<Input
					type="text"
					name="name"
					required
					placeholder="Product name"
					class="h-11 flex-1"
					bind:value={name}
				/>
				<Button
					type="button"
					variant="outline"
					class="h-11 w-11"
					aria-label="Scan barcode"
					title="Scan barcode"
					onclick={() => (scanning = true)}
				>
					<ScanBarcode />
				</Button>
			</div>
			<div class="grid grid-cols-2 gap-2">
				<Input type="date" name="expr" aria-label="Expiration date" class="h-11" />
				<Input
					type="number"
					name="quantity"
					min="1"
					inputmode="numeric"
					placeholder="Qty"
					class="h-11"
				/>
			</div>
			<select
				name="location"
				aria-label="Location"
				class="h-11 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 text-base shadow-xs outline-none md:text-sm dark:bg-input/30"
			>
				<option value="fridge">Fridge</option>
				<option value="freezer">Freezer</option>
				<option value="pantry">Pantry</option>
			</select>
			<Button type="submit" class="h-11 w-full">Add</Button>
		</div>
	</form>

	<BarcodeScanner bind:open={scanning} ondetected={lookup} />

	<ul class="mt-4 flex flex-col gap-2">
		{#if data.items.length === 0}
			<li class="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
				No items yet. Add your first one above.
			</li>
		{:else}
			{#each data.items as item}
				{@const d = daysUntil(item.expires_at)}
				<li class="flex items-center gap-2 rounded-xl border bg-card p-3 shadow-sm">
					<div class="min-w-0 flex-1">
						<p class="truncate font-medium">{item.name}</p>
						<p class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
							<span
								class="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground capitalize"
								>{item.location}</span
							>
							{#if d === null}
								<span class="text-xs text-muted-foreground">No date</span>
							{:else}
								<button
									type="button"
									onclick={() => toggleExact(item.id)}
									title={item.expires_at}
									class={d < 0
										? 'cursor-pointer text-xs font-medium text-destructive'
										: 'cursor-pointer text-xs text-muted-foreground'}
								>
									{exactIds.has(item.id) ? item.expires_at : expiryLabel(item.expires_at)}
								</button>
							{/if}
						</p>
					</div>
					<div class="flex shrink-0 items-center gap-1">
						<form action="?/adjust" method="POST" use:enhance>
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="delta" value="-1" />
							<Button type="submit" variant="outline" size="icon" aria-label="Decrease {item.name}"
								>−</Button
							>
						</form>
						<span class="w-8 text-center font-medium tabular-nums">{item.quantity}</span>
						<form action="?/adjust" method="POST" use:enhance>
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="delta" value="1" />
							<Button type="submit" variant="outline" size="icon" aria-label="Increase {item.name}"
								>+</Button
							>
						</form>
					</div>
					<form
						action="?/delete"
						method="POST"
						use:enhance={({ cancel }) => {
							const name = item.name;
							if (!confirm(`Delete ${name}?`)) cancel();
							return async ({ result, update }) => {
								await update();
								if (result.type === 'success') toast.success(`Deleted ${name}`);
							};
						}}
						class="shrink-0"
					>
						<input type="hidden" name="id" value={item.id} />
						<Button type="submit" variant="ghost" size="sm" aria-label="Delete {item.name}">
							Delete
						</Button>
					</form>
				</li>
			{/each}
		{/if}
	</ul>
</div>
