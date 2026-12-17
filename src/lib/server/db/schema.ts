import { integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

export const houses = sqliteTable('houses', {
	id: integer().primaryKey(),
	name: text().notNull()
});

export const locations = sqliteTable(
	'locations',
	{
		id: integer().primaryKey(),
		house_id: integer()
			.notNull()
			.references(() => houses.id, { onDelete: 'cascade' }),
		name: text().notNull()
	},
	(t) => [unique().on(t.house_id, t.name)]
);

export const items = sqliteTable('items', {
	id: integer().primaryKey(),
	location_id: integer()
		.notNull()
		.references(() => locations.id),
	title: text().notNull(),
	quantity: real().notNull().default(1),
	min_quantity: real().notNull().default(0),
	expires_at: text()
});
