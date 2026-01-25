CREATE TABLE `facilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`nameEn` varchar(255),
	`description` text,
	`logo` varchar(500),
	`coverImage` varchar(500),
	`phone` varchar(20),
	`email` varchar(255),
	`website` varchar(255),
	`address` text,
	`city` varchar(100),
	`latitude` varchar(50),
	`longitude` varchar(50),
	`commercialRegister` varchar(50),
	`taxNumber` varchar(50),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilityAvailability` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`serviceId` int,
	`dayOfWeek` int,
	`specificDate` timestamp,
	`startTime` varchar(10),
	`endTime` varchar(10),
	`isAvailable` boolean NOT NULL DEFAULT true,
	`maxBookings` int DEFAULT 1,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityAvailability_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilityEmployees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`userId` int NOT NULL,
	`roleId` int,
	`jobTitle` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityEmployees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilityRoles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityRoles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilityServices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`serviceId` int NOT NULL,
	`customPrice` varchar(20),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityServices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoiceItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoiceId` int NOT NULL,
	`serviceId` int,
	`description` text NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`unitPrice` varchar(20) NOT NULL,
	`total` varchar(20) NOT NULL,
	CONSTRAINT `invoiceItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`customerId` int NOT NULL,
	`bookingId` int,
	`quoteId` int,
	`invoiceNumber` varchar(50) NOT NULL,
	`title` varchar(255),
	`subtotal` varchar(20) NOT NULL,
	`discount` varchar(20) DEFAULT '0',
	`tax` varchar(20) DEFAULT '0',
	`total` varchar(20) NOT NULL,
	`paidAmount` varchar(20) DEFAULT '0',
	`status` enum('draft','sent','paid','partial','overdue','cancelled') NOT NULL DEFAULT 'draft',
	`dueDate` timestamp,
	`paidAt` timestamp,
	`notes` text,
	`createdById` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messageTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`type` enum('sms','whatsapp','email') NOT NULL,
	`purpose` enum('booking_confirmation','payment_reminder','task_reminder','custom') NOT NULL,
	`subject` varchar(255),
	`content` text NOT NULL,
	`variables` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messageTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`nameAr` varchar(255),
	`category` varchar(100),
	`description` text,
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `permissions_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `quoteItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`quoteId` int NOT NULL,
	`serviceId` int,
	`description` text NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`unitPrice` varchar(20) NOT NULL,
	`total` varchar(20) NOT NULL,
	CONSTRAINT `quoteItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `quotes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`customerId` int NOT NULL,
	`quoteNumber` varchar(50) NOT NULL,
	`title` varchar(255),
	`description` text,
	`subtotal` varchar(20) NOT NULL,
	`discount` varchar(20) DEFAULT '0',
	`tax` varchar(20) DEFAULT '0',
	`total` varchar(20) NOT NULL,
	`status` enum('draft','sent','accepted','rejected','expired') NOT NULL DEFAULT 'draft',
	`validUntil` timestamp,
	`notes` text,
	`createdById` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `quotes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rolePermissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roleId` int NOT NULL,
	`permissionId` int NOT NULL,
	CONSTRAINT `rolePermissions_id` PRIMARY KEY(`id`)
);
