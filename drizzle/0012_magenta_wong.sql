CREATE TABLE `vendor_customers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`customer_id` int NOT NULL,
	`total_bookings` int NOT NULL DEFAULT 0,
	`total_spent` decimal(10,2) NOT NULL DEFAULT '0',
	`last_booking_date` timestamp,
	`notes` text,
	`customer_type` enum('regular','vip','blocked') NOT NULL DEFAULT 'regular',
	`is_blocked` boolean NOT NULL DEFAULT false,
	`blocked_reason` text,
	`blocked_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `wallet_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`transaction_type` enum('booking_payment','withdrawal','commission','refund','adjustment') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`balance_after` decimal(10,2) NOT NULL,
	`transaction_status` enum('pending','completed','failed','cancelled') NOT NULL DEFAULT 'pending',
	`source_type` varchar(50),
	`source_id` int,
	`withdrawal_method` varchar(50),
	`withdrawal_details` json,
	`notes` text,
	`admin_notes` text,
	`created_by` varchar(100) NOT NULL DEFAULT 'system',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completed_at` timestamp,
	CONSTRAINT `wallet_transactions_id` PRIMARY KEY(`id`)
);
