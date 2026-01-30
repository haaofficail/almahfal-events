ALTER TABLE `subscription_plans` ADD `max_facilities` int DEFAULT 1;--> statement-breakpoint
ALTER TABLE `subscription_plans` ADD `max_services` int DEFAULT 10;--> statement-breakpoint
ALTER TABLE `subscription_plans` ADD `max_employees` int DEFAULT 5;--> statement-breakpoint
ALTER TABLE `users` ADD `custom_max_facilities` int;--> statement-breakpoint
ALTER TABLE `users` ADD `custom_max_services` int;--> statement-breakpoint
ALTER TABLE `users` ADD `custom_max_employees` int;--> statement-breakpoint
ALTER TABLE `users` ADD `admin_notes` text;