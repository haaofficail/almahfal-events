ALTER TABLE `categories` ADD `image` text;--> statement-breakpoint
ALTER TABLE `categories` ADD `displayOrder` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `categories` ADD `isActive` boolean DEFAULT true;