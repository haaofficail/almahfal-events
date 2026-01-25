ALTER TABLE `bookings` ADD `cancelledBy` int;--> statement-breakpoint
ALTER TABLE `bookings` ADD `cancelledAt` timestamp;--> statement-breakpoint
ALTER TABLE `bookings` ADD `refundAmount` decimal(10,2);--> statement-breakpoint
ALTER TABLE `bookings` ADD `refundStatus` enum('none','pending','processed','rejected') DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE `bookings` ADD `modificationHistory` text;