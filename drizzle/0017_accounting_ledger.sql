-- Accounting Ledger (Double-Entry)
-- نظام محاسبي مؤسسي: شجرة حسابات + قيود يومية

CREATE TABLE IF NOT EXISTS `accounting_accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `facilityId` int NOT NULL,
  `code` varchar(30) NOT NULL,
  `nameAr` varchar(255) NOT NULL,
  `nameEn` varchar(255) DEFAULT NULL,
  `type` enum('asset','liability','equity','income','expense') NOT NULL,
  `normalBalance` enum('debit','credit') NOT NULL,
  `isSystem` boolean NOT NULL DEFAULT false,
  `isActive` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_account_code_per_facility` (`facilityId`,`code`)
);

CREATE TABLE IF NOT EXISTS `accounting_settings` (
  `facilityId` int NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'SAR',
  `cashAccountId` int NOT NULL,
  `receivablesAccountId` int NOT NULL,
  `revenueAccountId` int NOT NULL,
  `refundsAccountId` int NOT NULL,
  `taxPayableAccountId` int DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`facilityId`)
);

CREATE TABLE IF NOT EXISTS `accounting_journal_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `facilityId` int NOT NULL,
  `entryNumber` varchar(60) NOT NULL,
  `entryDate` timestamp NOT NULL,
  `description` varchar(500) NOT NULL,
  `sourceType` enum('invoice','payment','refund') NOT NULL,
  `sourceId` int NOT NULL,
  `sourceEvent` varchar(80) NOT NULL,
  `status` enum('posted','void') NOT NULL DEFAULT 'posted',
  `createdById` int DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_journal_idempotency` (`facilityId`,`sourceType`,`sourceId`,`sourceEvent`)
);

CREATE TABLE IF NOT EXISTS `accounting_journal_lines` (
  `id` int NOT NULL AUTO_INCREMENT,
  `entryId` int NOT NULL,
  `accountId` int NOT NULL,
  `debit` decimal(12,2) NOT NULL DEFAULT 0.00,
  `credit` decimal(12,2) NOT NULL DEFAULT 0.00,
  `memo` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_journal_lines_entry` (`entryId`),
  KEY `idx_journal_lines_account` (`accountId`)
);
