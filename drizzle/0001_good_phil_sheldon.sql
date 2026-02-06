ALTER TABLE `task_assignments` MODIFY COLUMN `member_id` int;--> statement-breakpoint
ALTER TABLE `task_assignments` ADD `event_id` int NOT NULL;--> statement-breakpoint
ALTER TABLE `task_assignments` ADD `assigned_to_user_id` int NOT NULL;--> statement-breakpoint
ALTER TABLE `task_assignments` ADD `is_partial` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `task_assignments` ADD `partial_description` text;--> statement-breakpoint
ALTER TABLE `task_assignments` ADD `partial_percentage` int;--> statement-breakpoint
ALTER TABLE `task_assignments` ADD `status` varchar(50) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `task_assignments` ADD `completed_at` timestamp;