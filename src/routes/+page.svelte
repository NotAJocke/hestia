<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	import * as Table from '$lib/components/ui/table/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';

	let { data }: PageProps = $props();

	const today = new Date().toISOString().slice(0, 10);
</script>

<div class="h-screen w-screen px-7 py-3">
	<form action="?/add" method="POST" use:enhance class="flex w-1/3 flex-col gap-1">
		<Input type="text" name="name" required placeholder="Product name" />
		<Input type="date" name="expr" placeholder="Expiration date" />
		<Input type="number" name="quantity" placeholder="Quantity" />
		<Input type="text" name="location" placeholder="Location" />

		<Button type="submit" variant="outline">Add</Button>
	</form>

	<div class="h-3"></div>

	<Separator orientation="horizontal" />

	<div class="h-3"></div>

	<Table.Root>
		<Table.Header>
			<Table.Row>
				<Table.Head>Product Name</Table.Head>
				<Table.Head>Expiration Date</Table.Head>
				<Table.Head>Quantité</Table.Head>
				<Table.Head>Location</Table.Head>
				<Table.Head></Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#if data.items.length === 0}
				<Table.Row>
					<Table.Cell colspan={5}>No items yet.</Table.Cell>
				</Table.Row>
			{:else}
				{#each data.items as item}
					<Table.Row>
					<Table.Cell>{item.name}</Table.Cell>
					<Table.Cell
						class={item.expires_at && item.expires_at < today
							? 'font-medium text-destructive'
							: undefined}>{item.expires_at}</Table.Cell>
						<Table.Cell>{item.quantity}</Table.Cell>
						<Table.Cell>{item.location}</Table.Cell>
						<Table.Cell>
							<form action="?/delete" method="POST" use:enhance>
								<input type="hidden" name="id" value={item.id} />
								<Button type="submit" variant="destructive" size="sm">Delete</Button>
							</form>
						</Table.Cell>
					</Table.Row>
				{/each}
			{/if}
		</Table.Body>
	</Table.Root>
</div>
