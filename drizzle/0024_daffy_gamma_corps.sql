ALTER TABLE `facilities` ADD `slug` varchar(255);--> statement-breakpoint
ALTER TABLE `facilities` ADD `shortDescription` varchar(300);--> statement-breakpoint
ALTER TABLE `facilities` ADD `gallery` text;--> statement-breakpoint
ALTER TABLE `facilities` ADD `whatsapp` varchar(20);--> statement-breakpoint
ALTER TABLE `facilities` ADD `instagram` varchar(100);--> statement-breakpoint
ALTER TABLE `facilities` ADD `twitter` varchar(100);--> statement-breakpoint
ALTER TABLE `facilities` ADD `region` varchar(100);--> statement-breakpoint
ALTER TABLE `facilities` ADD `categoryId` int;--> statement-breakpoint
ALTER TABLE `facilities` ADD `rating` decimal(3,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `facilities` ADD `totalReviews` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `facilities` ADD `totalBookings` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `facilities` ADD `isVerified` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `facilities` ADD `isFeatured` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `services` ADD `facilityId` int;--> statement-breakpoint
ALTER TABLE `facilities` ADD CONSTRAINT `facilities_slug_unique` UNIQUE(`slug`);