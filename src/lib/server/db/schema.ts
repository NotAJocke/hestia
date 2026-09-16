import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const items = sqliteTable('items', {
	id: integer().primaryKey(),
	name: text().notNull(),
	quantity: real().notNull().default(1),
	location: text().notNull().default('fridge'),
	expires_at: text(),
	min_quantity: real().notNull().default(0)
});
