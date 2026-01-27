ALTER TABLE `event_templates` ADD `category` varchar(100) DEFAULT 'other';--> statement-breakpoint
ALTER TABLE `event_templates` ADD `default_budget` decimal(12,2) DEFAULT '0';--> statement-breakpoint
ALTER TABLE `event_templates` ADD `default_guest_count` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `event_templates` ADD `default_duration` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `event_templates` ADD `tasks` json;--> statement-breakpoint
ALTER TABLE `event_templates` ADD `checklist` json;--> statement-breakpoint
ALTER TABLE `event_templates` ADD `suggested_services` json;--> statement-breakpoint
ALTER TABLE `event_templates` ADD `is_public` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `event_templates` ADD `created_by` int;--> statement-breakpoint
ALTER TABLE `event_templates` ADD `usage_count` int DEFAULT 0;