CREATE TABLE `quarantine_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`source_table` varchar(100) NOT NULL,
	`source_id` int NOT NULL,
	`quarantine_reason` enum('orphan_no_service','orphan_no_user','orphan_no_facility','null_critical_field','duplicate_record','data_integrity_error','manual_quarantine') NOT NULL,
	`reason_details` text,
	`original_data` json,
	`quarantined_by` varchar(100) NOT NULL DEFAULT 'system',
	`quarantine_status` enum('quarantined','restored','deleted','resolved') NOT NULL DEFAULT 'quarantined',
	`resolved_by` varchar(100),
	`resolved_at` timestamp,
	`resolution_notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `quarantine_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `bookings` ADD `isQuarantined` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `bookings` ADD `quarantineReason` varchar(255);--> statement-breakpoint
ALTER TABLE `bookings` ADD `quarantinedAt` timestamp;--> statement-breakpoint
ALTER TABLE `services` ADD `isQuarantined` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `services` ADD `quarantineReason` varchar(255);--> statement-breakpoint
ALTER TABLE `services` ADD `quarantinedAt` timestamp;