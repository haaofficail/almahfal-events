CREATE TABLE `api_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`key_hash` varchar(64) NOT NULL,
	`key_prefix` varchar(12) NOT NULL,
	`scopes` text NOT NULL,
	`last_used_at` timestamp,
	`expires_at` timestamp,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `api_keys_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`user_role` varchar(20),
	`user_ip` varchar(45),
	`user_agent` varchar(500),
	`action` varchar(50) NOT NULL,
	`resource` varchar(50) NOT NULL,
	`resource_id` int,
	`previous_value` text,
	`new_value` text,
	`metadata` text,
	`success` boolean NOT NULL DEFAULT true,
	`error_message` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `idempotency_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(100) NOT NULL,
	`user_id` int NOT NULL,
	`endpoint` varchar(100) NOT NULL,
	`request_hash` varchar(64) NOT NULL,
	`response_status` int,
	`response_body` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp NOT NULL,
	CONSTRAINT `idempotency_keys_id` PRIMARY KEY(`id`),
	CONSTRAINT `idempotency_keys_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `rate_limit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`identifier` varchar(100) NOT NULL,
	`endpoint` varchar(100) NOT NULL,
	`request_count` int NOT NULL DEFAULT 1,
	`window_start` timestamp NOT NULL,
	`window_end` timestamp NOT NULL,
	`blocked` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rate_limit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhook_endpoints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`url` varchar(500) NOT NULL,
	`secret` varchar(100) NOT NULL,
	`events` text NOT NULL,
	`description` varchar(255),
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhook_endpoints_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhook_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`endpoint_id` int NOT NULL,
	`event_id` varchar(100) NOT NULL,
	`event_type` varchar(50) NOT NULL,
	`payload` text NOT NULL,
	`status_code` int NOT NULL,
	`response_body` text,
	`duration` int NOT NULL,
	`success` boolean NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhook_logs_id` PRIMARY KEY(`id`)
);
