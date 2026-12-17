import { db } from '$lib/server/db';
import { houses, items, locations } from '$lib/server/db/schema';
import { and, asc, eq, sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import type { Actions } from '@sveltejs/kit';

export const load: PageServerLoad = async () => {
	const [house] = await db.select().from(houses).orderBy(asc(houses.id)).limit(1);
	if (!house) return { items: [], locations: [] };

	return {
		items: await db
			.select({
				id: items.id,
				title: items.title,
				quantity: items.quantity,
				min_quantity: items.min_quantity,
				expires_at: items.expires_at,
				location: locations.name
			})
			.from(items)
			.innerJoin(locations, eq(items.location_id, locations.id))
			.where(eq(locations.house_id, house.id))
			// undated items last, so the soonest expiry is never pushed past the limit
			.orderBy(sql`${items.expires_at} is null`, asc(items.expires_at), asc(items.title))
			.limit(50),
		locations: await db
			.select({ name: locations.name })
			.from(locations)
			.where(eq(locations.house_id, house.id))
			.orderBy(asc(locations.name))
	};
};

export const actions = {
	add: async ({ request }) => {
		const data = await request.formData();
		const title = data.get('name');
		const expr = data.get('expr');
		const quantity = data.get('quantity');
		const locationName = String(data.get('location') ?? '').trim();

		if (!title || !locationName) return;

		// pre-auth stopgap: one implicit house, locations created on first use
		let [house] = await db.select().from(houses).orderBy(asc(houses.id)).limit(1);
		if (!house) [house] = await db.insert(houses).values({ name: 'Home' }).returning();

		let [location] = await db
			.select()
			.from(locations)
			.where(and(eq(locations.house_id, house.id), eq(locations.name, locationName)))
			.limit(1);
		if (!location) {
			[location] = await db
				.insert(locations)
				.values({ house_id: house.id, name: locationName })
				.returning();
		}

		await db.insert(items).values({
			title: String(title),
			expires_at: expr ? String(expr) : null,
			quantity: Number(quantity) || 1,
			location_id: location.id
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
