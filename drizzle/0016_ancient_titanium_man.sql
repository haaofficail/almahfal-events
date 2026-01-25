CREATE TABLE `event_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`user_id` int,
	`invited_email` varchar(320),
	`invited_phone` varchar(20),
	`invited_name` varchar(255),
	`role` varchar(50) DEFAULT 'member',
	`status` varchar(50) DEFAULT 'pending',
	`invited_at` timestamp DEFAULT (now()),
	`accepted_at` timestamp,
	`invited_by` int,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `event_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`member_id` int NOT NULL,
	`assigned_by` int NOT NULL,
	`assigned_at` timestamp DEFAULT (now()),
	`notes` text,
	CONSTRAINT `task_assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_attachments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`file_url` varchar(500) NOT NULL,
	`file_type` varchar(50),
	`file_size` int,
	`uploaded_by` int,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `task_attachments_id` PRIMARY KEY(`id`)
);
