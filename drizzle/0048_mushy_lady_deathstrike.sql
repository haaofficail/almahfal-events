ALTER TABLE `subscription_plans` ADD `max_offers_per_month` int DEFAULT 3;--> statement-breakpoint
ALTER TABLE `subscription_plans` ADD `has_advanced_reports` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `subscription_plans` ADD `has_api_access` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `subscription_plans` ADD `support_level` enum('basic','priority','vip','dedicated') DEFAULT 'basic';