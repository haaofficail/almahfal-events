CREATE TABLE `task_offer_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`offer_id` int NOT NULL,
	`event_id` int NOT NULL,
	`user_id` int NOT NULL,
	`offer_title` varchar(200),
	`offer_price` decimal(10,2),
	`original_price` decimal(10,2),
	`discount_percent` int,
	`facility_id` int,
	`facility_name` varchar(200),
	`status` enum('selected','booked','cancelled') NOT NULL DEFAULT 'selected',
	`booking_id` int,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `task_offer_links_id` PRIMARY KEY(`id`)
);
