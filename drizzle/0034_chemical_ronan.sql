CREATE TABLE `payment_installments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`booking_id` int NOT NULL,
	`external_booking_id` int,
	`installment_type` enum('deposit','remaining','partial','full') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(3) DEFAULT 'SAR',
	`due_date` timestamp,
	`status` enum('pending','paid','overdue','cancelled','refunded') NOT NULL DEFAULT 'pending',
	`paid_at` timestamp,
	`payment_method` enum('stripe','cash','bank_transfer','other'),
	`payment_reference` varchar(100),
	`received_by` int,
	`receipt_url` text,
	`refunded_at` timestamp,
	`refund_amount` decimal(10,2),
	`refund_reason` text,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payment_installments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payment_reminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`installment_id` int NOT NULL,
	`booking_id` int NOT NULL,
	`reminder_type` enum('upcoming','due_today','overdue') NOT NULL,
	`channel` enum('sms','whatsapp','email','push') NOT NULL,
	`scheduled_at` timestamp NOT NULL,
	`sent_at` timestamp,
	`status` enum('scheduled','sent','failed','cancelled') NOT NULL DEFAULT 'scheduled',
	`custom_message` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payment_reminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_deposit_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`is_enabled` boolean NOT NULL DEFAULT false,
	`deposit_percentage` int NOT NULL DEFAULT 25,
	`allow_custom_percentage` boolean DEFAULT false,
	`min_percentage` int DEFAULT 10,
	`max_percentage` int DEFAULT 50,
	`remaining_due_type` enum('before_event','on_arrival','after_event','custom') NOT NULL DEFAULT 'before_event',
	`remaining_due_days` int DEFAULT 3,
	`allow_online_payment` boolean DEFAULT true,
	`allow_cash_payment` boolean DEFAULT true,
	`allow_bank_transfer` boolean DEFAULT true,
	`refund_policy` enum('full_refund','partial_refund','no_refund') NOT NULL DEFAULT 'partial_refund',
	`refund_percentage` int DEFAULT 50,
	`refund_deadline_days` int DEFAULT 7,
	`send_reminder_before_due` boolean DEFAULT true,
	`reminder_days_before` int DEFAULT 2,
	`deposit_terms` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_deposit_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `vendor_deposit_settings_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
ALTER TABLE `bookings` MODIFY COLUMN `paymentStatus` enum('pending','deposit_paid','paid','refunded') NOT NULL DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `bookings` ADD `depositRequired` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `bookings` ADD `depositAmount` decimal(10,2);--> statement-breakpoint
ALTER TABLE `bookings` ADD `depositPercentage` int;--> statement-breakpoint
ALTER TABLE `bookings` ADD `depositPaid` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `bookings` ADD `depositPaidAt` timestamp;--> statement-breakpoint
ALTER TABLE `bookings` ADD `depositPaymentId` varchar(100);--> statement-breakpoint
ALTER TABLE `bookings` ADD `remainingAmount` decimal(10,2);--> statement-breakpoint
ALTER TABLE `bookings` ADD `remainingDueDate` timestamp;--> statement-breakpoint
ALTER TABLE `bookings` ADD `remainingPaid` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `bookings` ADD `remainingPaidAt` timestamp;--> statement-breakpoint
ALTER TABLE `bookings` ADD `remainingPaymentId` varchar(100);--> statement-breakpoint
ALTER TABLE `bookings` ADD `remainingPaymentMethod` enum('online','cash','transfer');