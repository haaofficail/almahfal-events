ALTER TABLE `facilities` ADD `marketplaceEnabled` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `facilities` ADD `marketplaceEnabledAt` timestamp;--> statement-breakpoint
ALTER TABLE `facilities` ADD `marketplaceEnabledBy` int;--> statement-breakpoint
ALTER TABLE `subscription_plans` ADD `marketplace_access` boolean DEFAULT false;