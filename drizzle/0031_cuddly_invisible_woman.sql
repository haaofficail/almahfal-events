CREATE TABLE `revoked_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`session_id` varchar(64) NOT NULL,
	`user_id` int NOT NULL,
	`reason` varchar(100),
	`revoked_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp NOT NULL,
	CONSTRAINT `revoked_tokens_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`session_id` varchar(64) NOT NULL,
	`device_fingerprint` varchar(64),
	`user_agent` text,
	`ip_address` varchar(45),
	`device_type` varchar(50),
	`is_active` boolean NOT NULL DEFAULT true,
	`last_seen_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp NOT NULL,
	`refresh_token_hash` varchar(64),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`revoked_at` timestamp,
	CONSTRAINT `user_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_sessions_session_id_unique` UNIQUE(`session_id`)
);
--> statement-breakpoint
ALTER TABLE `user_subscriptions` MODIFY COLUMN `status` enum('active','expired','cancelled','pending','trial','past_due') NOT NULL DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `user_subscriptions` ADD `stripe_customer_id` varchar(100);--> statement-breakpoint
ALTER TABLE `user_subscriptions` ADD `stripe_subscription_id` varchar(100);--> statement-breakpoint
ALTER TABLE `user_subscriptions` ADD `grace_period_end` timestamp;--> statement-breakpoint
ALTER TABLE `user_subscriptions` ADD `dunning_attempts` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `user_subscriptions` ADD `last_dunning_at` timestamp;