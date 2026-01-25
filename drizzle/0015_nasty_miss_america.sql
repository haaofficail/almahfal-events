CREATE TABLE `client_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`template_id` int,
	`name` varchar(255) NOT NULL,
	`description` text,
	`event_date` timestamp,
	`location` varchar(500),
	`budget` decimal(12,2),
	`status` varchar(50) DEFAULT 'planning',
	`notes` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `client_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `client_tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`user_id` int NOT NULL,
	`template_task_id` int,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`execution_type` varchar(50) DEFAULT 'manual',
	`mahfal_booking_id` int,
	`mahfal_invoice_id` int,
	`external_vendor_name` varchar(255),
	`external_vendor_phone` varchar(50),
	`external_vendor_email` varchar(255),
	`external_invoice_number` varchar(100),
	`external_invoice_image_url` varchar(500),
	`estimated_cost` decimal(10,2),
	`actual_cost` decimal(10,2),
	`paid_amount` decimal(10,2) DEFAULT '0',
	`payment_status` varchar(50) DEFAULT 'unpaid',
	`due_date` timestamp,
	`completed_at` timestamp,
	`status` varchar(50) DEFAULT 'pending',
	`priority` varchar(20) DEFAULT 'medium',
	`reminder_enabled` boolean DEFAULT true,
	`reminder_days_before` int DEFAULT 3,
	`last_reminder_sent_at` timestamp,
	`notes` text,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `client_tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_en` varchar(255),
	`description` text,
	`icon` varchar(100),
	`color` varchar(20),
	`is_active` boolean DEFAULT true,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `event_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_en` varchar(255),
	`icon` varchar(100),
	`color` varchar(20),
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `task_categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`invoice_number` varchar(100),
	`vendor_name` varchar(255),
	`amount` decimal(10,2) NOT NULL,
	`paid_amount` decimal(10,2) DEFAULT '0',
	`due_date` timestamp,
	`image_url` varchar(500),
	`notes` text,
	`status` varchar(50) DEFAULT 'pending',
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `task_invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_reminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`reminder_date` timestamp NOT NULL,
	`reminder_type` varchar(50) DEFAULT 'both',
	`client_message_sent` boolean DEFAULT false,
	`client_message_sent_at` timestamp,
	`client_message_channel` varchar(50),
	`vendor_message_sent` boolean DEFAULT false,
	`vendor_message_sent_at` timestamp,
	`vendor_message_channel` varchar(50),
	`status` varchar(50) DEFAULT 'pending',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `task_reminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `template_tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`template_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`default_days_before_event` int,
	`estimated_cost` decimal(10,2),
	`sort_order` int DEFAULT 0,
	`is_required` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `template_tasks_id` PRIMARY KEY(`id`)
);
