CREATE TABLE `cities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_en` varchar(100),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`population` int,
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `cities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_share_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`share_slug` varchar(50) NOT NULL,
	`cover_image` varchar(500),
	`theme_color` varchar(20) DEFAULT '#8B1538',
	`is_public` boolean DEFAULT false,
	`show_countdown` boolean DEFAULT true,
	`show_location` boolean DEFAULT true,
	`show_tasks` boolean DEFAULT false,
	`custom_message` text,
	`view_count` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `event_share_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `event_share_settings_event_id_unique` UNIQUE(`event_id`),
	CONSTRAINT `event_share_settings_share_slug_unique` UNIQUE(`share_slug`)
);
--> statement-breakpoint
CREATE TABLE `peak_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int,
	`service_id` int,
	`start_time` varchar(10) NOT NULL,
	`end_time` varchar(10) NOT NULL,
	`price_multiplier` decimal(4,2) DEFAULT '1.00',
	`fixed_price` decimal(10,2),
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `peak_pricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `regions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_en` varchar(100),
	`code` varchar(10) NOT NULL,
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `regions_id` PRIMARY KEY(`id`),
	CONSTRAINT `regions_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `seasonal_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int,
	`service_id` int,
	`name` varchar(100) NOT NULL,
	`start_date` timestamp NOT NULL,
	`end_date` timestamp NOT NULL,
	`price_multiplier` decimal(4,2) DEFAULT '1.00',
	`fixed_price` decimal(10,2),
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `seasonal_pricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_category_mappings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_category_id` int NOT NULL,
	`service_category_id` int NOT NULL,
	`priority` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `task_category_mappings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `weekday_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int,
	`service_id` int,
	`day_of_week` int NOT NULL,
	`price_multiplier` decimal(4,2) DEFAULT '1.00',
	`fixed_price` decimal(10,2),
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `weekday_pricing_id` PRIMARY KEY(`id`)
);
