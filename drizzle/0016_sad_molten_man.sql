CREATE TABLE `cancellation_policies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`rules` json NOT NULL,
	`is_default` boolean DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cancellation_policies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_availability` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`availability_type` enum('always','specific_days','date_range','custom') NOT NULL DEFAULT 'always',
	`week_days` json,
	`start_date` date,
	`end_date` date,
	`start_time` time,
	`end_time` time,
	`min_advance_booking` int DEFAULT 1,
	`max_advance_booking` int DEFAULT 365,
	`is_peak_time` boolean DEFAULT false,
	`peak_price_multiplier` decimal(3,2) DEFAULT '1.00',
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_availability_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_pricing_packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`price` decimal(10,2) NOT NULL,
	`original_price` decimal(10,2),
	`features` json,
	`included_addons` json,
	`is_popular` boolean DEFAULT false,
	`is_active` boolean NOT NULL DEFAULT true,
	`display_order` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_pricing_packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_types` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name_ar` varchar(100) NOT NULL,
	`name_en` varchar(100),
	`slug` varchar(100) NOT NULL,
	`description` text,
	`icon` varchar(50),
	`color` varchar(20) DEFAULT '#6366F1',
	`dynamic_fields` json,
	`display_order` int DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_types_id` PRIMARY KEY(`id`),
	CONSTRAINT `service_types_slug_unique` UNIQUE(`slug`)
);
