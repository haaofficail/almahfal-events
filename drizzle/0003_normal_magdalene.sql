CREATE TABLE `theme_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`portal` varchar(20) NOT NULL,
	`category` varchar(50) NOT NULL,
	`setting_key` varchar(100) NOT NULL,
	`setting_value` text NOT NULL,
	`value_type` varchar(30) NOT NULL,
	`label_ar` varchar(100),
	`label_en` varchar(100),
	`sort_order` int NOT NULL DEFAULT 0,
	`default_value` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`updated_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `theme_settings_id` PRIMARY KEY(`id`)
);
