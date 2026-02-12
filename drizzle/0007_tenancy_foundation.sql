-- 0007_tenancy_foundation.sql
-- Multi-tenant SaaS foundation: organizations + memberships + invites + domain mapping

CREATE TABLE IF NOT EXISTS `organizations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(80) NOT NULL,
  `ownerUserId` int NOT NULL,
  `isActive` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `organizations_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `organization_members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `orgId` int NOT NULL,
  `userId` int NOT NULL,
  `memberRole` enum('owner','admin','staff') NOT NULL DEFAULT 'staff',
  `isActive` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `organization_members_orgId_idx` (`orgId`),
  KEY `organization_members_userId_idx` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `organization_invites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `orgId` int NOT NULL,
  `email` varchar(320) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `memberRole` enum('admin','staff') NOT NULL DEFAULT 'staff',
  `token` varchar(64) NOT NULL,
  `expiresAt` timestamp NOT NULL,
  `acceptedAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `organization_invites_token_unique` (`token`),
  KEY `organization_invites_orgId_idx` (`orgId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `organization_domains` (
  `id` int NOT NULL AUTO_INCREMENT,
  `orgId` int NOT NULL,
  `domain` varchar(255) NOT NULL,
  `isVerified` boolean NOT NULL DEFAULT false,
  `verifiedAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `organization_domains_domain_unique` (`domain`),
  KEY `organization_domains_orgId_idx` (`orgId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Backward-compatible columns
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `currentOrgId` int DEFAULT NULL;
ALTER TABLE `services` ADD COLUMN IF NOT EXISTS `orgId` int DEFAULT NULL;
ALTER TABLE `facilities` ADD COLUMN IF NOT EXISTS `orgId` int DEFAULT NULL;
