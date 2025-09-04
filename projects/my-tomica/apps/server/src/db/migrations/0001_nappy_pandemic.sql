CREATE TABLE `collection_stats` (
	`user_id` text PRIMARY KEY NOT NULL,
	`total_owned` integer DEFAULT 0 NOT NULL,
	`series_stats` text,
	`last_calculated` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_collections` (
	`user_id` text PRIMARY KEY NOT NULL,
	`collection_bitmap` blob NOT NULL,
	`owned_count` integer DEFAULT 0 NOT NULL,
	`wish_list_bitmap` blob,
	`is_public` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `user` ADD `display_name` text;--> statement-breakpoint
ALTER TABLE `user` ADD `public_id` text;--> statement-breakpoint
CREATE UNIQUE INDEX `user_public_id_unique` ON `user` (`public_id`);