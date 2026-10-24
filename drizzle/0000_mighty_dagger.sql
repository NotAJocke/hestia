CREATE TABLE `items` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`quantity` real DEFAULT 1 NOT NULL,
	`location` text DEFAULT 'fridge' NOT NULL,
	`expires_at` text
);
