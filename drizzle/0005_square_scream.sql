CREATE TABLE `inquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`user_id` int NOT NULL,
	`vendor_id` int NOT NULL,
	`question` text NOT NULL,
	`customer_name` varchar(100),
	`customer_phone` varchar(20),
	`customer_email` varchar(320),
	`status` enum('pending','answered','closed') NOT NULL DEFAULT 'pending',
	`is_public` boolean NOT NULL DEFAULT false,
	`is_helpful` boolean,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`answered_at` timestamp,
	`closed_at` timestamp,
	CONSTRAINT `inquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inquiry_replies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`inquiry_id` int NOT NULL,
	`vendor_id` int NOT NULL,
	`reply` text NOT NULL,
	`is_auto_reply` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inquiry_replies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inquiry_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`title` varchar(100) NOT NULL,
	`content` text NOT NULL,
	`usage_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inquiry_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `facilities` ADD `commercialRegisterFile` varchar(500);--> statement-breakpoint
ALTER TABLE `facilities` ADD `activityLicense` varchar(50);--> statement-breakpoint
ALTER TABLE `facilities` ADD `activityLicenseFile` varchar(500);--> statement-breakpoint
ALTER TABLE `facilities` ADD `taxCertificateFile` varchar(500);--> statement-breakpoint
ALTER TABLE `facilities` ADD `ownerIdNumber` varchar(20);--> statement-breakpoint
ALTER TABLE `facilities` ADD `ownerIdFile` varchar(500);--> statement-breakpoint
ALTER TABLE `facilities` ADD `legalVerificationStatus` enum('pending','verified','rejected') DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `facilities` ADD `verifiedAt` timestamp;--> statement-breakpoint
ALTER TABLE `facilities` ADD `verifiedBy` int;--> statement-breakpoint
ALTER TABLE `facilities` ADD `rejectionReason` text;