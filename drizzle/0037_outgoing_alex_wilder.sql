ALTER TABLE `reviews` ADD `facilityId` int;--> statement-breakpoint
ALTER TABLE `reviews` ADD `responseAt` timestamp;--> statement-breakpoint
ALTER TABLE `reviews` ADD `status` enum('pending','approved','rejected') DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `reviews` ADD `moderatedBy` int;--> statement-breakpoint
ALTER TABLE `reviews` ADD `moderatedAt` timestamp;--> statement-breakpoint
ALTER TABLE `reviews` ADD `rejectionReason` text;--> statement-breakpoint
ALTER TABLE `reviews` ADD `isVerifiedPurchase` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `reviews` ADD `helpfulCount` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `reviews` ADD `reportCount` int DEFAULT 0;