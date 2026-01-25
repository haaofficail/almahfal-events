CREATE TABLE `notificationLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`notificationId` int,
	`userId` int NOT NULL,
	`channel` enum('in_app','email','whatsapp','push','sms') NOT NULL,
	`status` enum('pending','sent','delivered','failed','bounced') NOT NULL DEFAULT 'pending',
	`recipient` varchar(320),
	`errorMessage` text,
	`sentAt` timestamp,
	`deliveredAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notificationLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notificationPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`inAppEnabled` boolean NOT NULL DEFAULT true,
	`inAppSound` boolean NOT NULL DEFAULT true,
	`emailEnabled` boolean NOT NULL DEFAULT true,
	`emailBookings` boolean NOT NULL DEFAULT true,
	`emailPayments` boolean NOT NULL DEFAULT true,
	`emailPromotions` boolean NOT NULL DEFAULT true,
	`emailReminders` boolean NOT NULL DEFAULT true,
	`whatsappEnabled` boolean NOT NULL DEFAULT true,
	`whatsappBookings` boolean NOT NULL DEFAULT true,
	`whatsappReminders` boolean NOT NULL DEFAULT true,
	`pushEnabled` boolean NOT NULL DEFAULT true,
	`pushBookings` boolean NOT NULL DEFAULT true,
	`pushPromotions` boolean NOT NULL DEFAULT false,
	`smsEnabled` boolean NOT NULL DEFAULT false,
	`smsBookings` boolean NOT NULL DEFAULT false,
	`smsReminders` boolean NOT NULL DEFAULT false,
	`quietHoursEnabled` boolean NOT NULL DEFAULT false,
	`quietHoursStart` varchar(5),
	`quietHoursEnd` varchar(5),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notificationPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `notificationPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `notificationTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`type` varchar(50) NOT NULL,
	`titleAr` varchar(200) NOT NULL,
	`titleEn` varchar(200),
	`bodyAr` text NOT NULL,
	`bodyEn` text,
	`emailSubject` varchar(200),
	`emailHtml` text,
	`whatsappTemplate` text,
	`smsTemplate` text,
	`variables` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notificationTemplates_id` PRIMARY KEY(`id`),
	CONSTRAINT `notificationTemplates_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `pushSubscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`endpoint` text NOT NULL,
	`keys` text NOT NULL,
	`userAgent` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`lastUsedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pushSubscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `notifications` MODIFY COLUMN `type` enum('booking_created','booking_confirmed','booking_cancelled','booking_reminder','payment_success','payment_failed','payment_refund','review_request','review_reply','promotion','announcement','system','custom') NOT NULL;--> statement-breakpoint
ALTER TABLE `notifications` ADD `priority` enum('low','medium','high','urgent') DEFAULT 'medium' NOT NULL;--> statement-breakpoint
ALTER TABLE `notifications` ADD `channels` text;--> statement-breakpoint
ALTER TABLE `notifications` ADD `readAt` timestamp;--> statement-breakpoint
ALTER TABLE `notifications` ADD `metadata` text;--> statement-breakpoint
ALTER TABLE `notifications` ADD `actionUrl` text;--> statement-breakpoint
ALTER TABLE `notifications` ADD `imageUrl` text;--> statement-breakpoint
ALTER TABLE `notifications` ADD `expiresAt` timestamp;