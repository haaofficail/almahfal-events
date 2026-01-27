CREATE TABLE `ical_blocked_dates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`feed_id` int NOT NULL,
	`service_id` int NOT NULL,
	`external_uid` varchar(255),
	`summary` varchar(500),
	`start_date` bigint NOT NULL,
	`end_date` bigint NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ical_blocked_dates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ical_export_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`service_id` int,
	`token` varchar(64) NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`access_count` int DEFAULT 0,
	`last_access_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ical_export_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `ical_export_tokens_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `ical_feeds` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`service_id` int,
	`name` varchar(100) NOT NULL,
	`feed_url` text NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`last_sync_at` timestamp,
	`last_sync_status` enum('success','failed','pending') DEFAULT 'pending',
	`last_sync_error` text,
	`sync_count` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ical_feeds_id` PRIMARY KEY(`id`)
);
