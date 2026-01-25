ALTER TABLE `payments` MODIFY COLUMN `transactionId` varchar(255);--> statement-breakpoint
ALTER TABLE `payments` ADD `method` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `payments` ADD `hyperPayId` varchar(255);--> statement-breakpoint
ALTER TABLE `payments` ADD `hyperPayStatus` varchar(100);--> statement-breakpoint
ALTER TABLE `payments` DROP COLUMN `paymentMethod`;