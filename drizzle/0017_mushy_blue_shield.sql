CREATE TABLE `accounting_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`code` varchar(30) NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255),
	`type` enum('asset','liability','equity','income','expense') NOT NULL,
	`normalBalance` enum('debit','credit') NOT NULL,
	`isSystem` boolean NOT NULL DEFAULT false,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accounting_accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `accounting_journal_entries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`entryNumber` varchar(60) NOT NULL,
	`entryDate` timestamp NOT NULL,
	`description` varchar(500) NOT NULL,
	`sourceType` enum('invoice','payment','refund') NOT NULL,
	`sourceId` int NOT NULL,
	`sourceEvent` varchar(80) NOT NULL,
	`status` enum('posted','void') NOT NULL DEFAULT 'posted',
	`createdById` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `accounting_journal_entries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `accounting_journal_lines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entryId` int NOT NULL,
	`accountId` int NOT NULL,
	`debit` decimal(12,2) NOT NULL DEFAULT '0.00',
	`credit` decimal(12,2) NOT NULL DEFAULT '0.00',
	`memo` varchar(255),
	CONSTRAINT `accounting_journal_lines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `accounting_settings` (
	`facilityId` int NOT NULL,
	`currency` varchar(10) NOT NULL DEFAULT 'SAR',
	`cashAccountId` int NOT NULL,
	`receivablesAccountId` int NOT NULL,
	`revenueAccountId` int NOT NULL,
	`refundsAccountId` int NOT NULL,
	`taxPayableAccountId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accounting_settings_facilityId` PRIMARY KEY(`facilityId`)
);
--> statement-breakpoint
CREATE TABLE `organization_domains` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`domain` varchar(255) NOT NULL,
	`isVerified` boolean NOT NULL DEFAULT false,
	`verifiedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `organization_domains_id` PRIMARY KEY(`id`),
	CONSTRAINT `organization_domains_domain_unique` UNIQUE(`domain`)
);
--> statement-breakpoint
CREATE TABLE `organization_invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`email` varchar(320),
	`phone` varchar(20),
	`memberRole` enum('admin','staff') NOT NULL DEFAULT 'staff',
	`token` varchar(64) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`acceptedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `organization_invites_id` PRIMARY KEY(`id`),
	CONSTRAINT `organization_invites_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `organization_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`userId` int NOT NULL,
	`memberRole` enum('owner','admin','staff') NOT NULL DEFAULT 'staff',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `organization_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(80) NOT NULL,
	`ownerUserId` int NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizations_id` PRIMARY KEY(`id`),
	CONSTRAINT `organizations_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `rbac_permission_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(64) NOT NULL,
	`description` text,
	`portal` enum('mahfal','souq','vendor','core','all') NOT NULL DEFAULT 'all',
	`isSystem` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rbac_permission_templates_id` PRIMARY KEY(`id`),
	CONSTRAINT `rbac_permission_templates_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `rbac_role_permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`role_id` int NOT NULL,
	`permission_key` varchar(128) NOT NULL,
	CONSTRAINT `rbac_role_permissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rbac_roles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(64) NOT NULL,
	`description` text,
	`isSystem` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rbac_roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `rbac_roles_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `rbac_template_permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`template_id` int NOT NULL,
	`permission_key` varchar(128) NOT NULL,
	CONSTRAINT `rbac_template_permissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rbac_user_permission_overrides` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`permission_key` varchar(128) NOT NULL,
	`effect` enum('grant','deny') NOT NULL,
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rbac_user_permission_overrides_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rbac_user_roles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`role_id` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rbac_user_roles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `facilities` ADD `orgId` int;--> statement-breakpoint
ALTER TABLE `services` ADD `orgId` int;--> statement-breakpoint
ALTER TABLE `users` ADD `currentOrgId` int;