import { db } from '$lib/server/db';
import { items } from '$lib/server/db/schema';
import { asc, eq, sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import type { Actions } from '@sveltejs/kit';

export const load: PageServerLoad = async () => {
	return {
		items: await db
			.select()
			.from(items)
			// undated items last, so the soonest expiry is never pushed past the limit
			.orderBy(sql`${items.expires_at} is null`, asc(items.expires_at), asc(items.name))
			.limit(50)
	};
};

export const actions = {
	add: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name') as string;
		const expr = data.get('expr');
		const quantity = data.get('quantity');
		const location = data.get('location');

		if (!name) return;

		const rawLocation = String(location);
		const validLocations = ['fridge', 'freezer', 'pantry'];

		await db.insert(items).values({
			name: name,
			expires_at: expr ? String(expr) : null,
			quantity: Number(quantity) || 1,
			location: validLocations.includes(rawLocation) ? rawLocation : 'fridge'
		});
	},
	delete: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));

		if (id) {
			await db.delete(items).where(eq(items.id, id));
		}
	},
	adjust: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));
		const delta = Number(data.get('delta'));

		if (!id || !delta) return;

		const [row] = await db.select().from(items).where(eq(items.id, id)).limit(1);
		if (!row) return;

		const next = Math.max(0, (row.quantity ?? 0) + delta);
		await db.update(items).set({ quantity: next }).where(eq(items.id, id));
	}
} satisfies Actions;
