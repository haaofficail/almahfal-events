ALTER TABLE `support_tickets` MODIFY COLUMN `priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium';--> statement-breakpoint
ALTER TABLE `audit_logs` ADD `organization_id` int;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD `actor_id` int;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD `entity_type` varchar(80);--> statement-breakpoint
ALTER TABLE `audit_logs` ADD `entity_id` int;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD `ip_address` varchar(45);