CREATE TABLE `houses` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `items` (
	`id` integer PRIMARY KEY NOT NULL,
	`location_id` integer NOT NULL,
	`title` text NOT NULL,
	`quantity` real DEFAULT 1 NOT NULL,
	`min_quantity` real DEFAULT 0 NOT NULL,
	`expires_at` text,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `locations` (
	`id` integer PRIMARY KEY NOT NULL,
	`house_id` integer NOT NULL,
	`name` text NOT NULL,
	FOREIGN KEY (`house_id`) REFERENCES `houses`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `locations_house_id_name_unique` ON `locations` (`house_id`,`name`);