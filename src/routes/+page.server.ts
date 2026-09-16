import { db } from '$lib/server/db';
import { items } from '$lib/server/db/schema';
import { asc, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import type { Actions } from '@sveltejs/kit';

export const load: PageServerLoad = async () => {
	return {
		items: await db.select().from(items).orderBy(asc(items.expires_at), asc(items.name)).limit(50)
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

		await db.insert(items).values({
			name: name,
			expires_at: expr ? String(expr) : null,
			quantity: Number(quantity) || 1,
			location: String(location) || 'fridge'
		});
	},
	delete: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));

		if (id) {
			await db.delete(items).where(eq(items.id, id));
		}
	}
} satisfies Actions;
