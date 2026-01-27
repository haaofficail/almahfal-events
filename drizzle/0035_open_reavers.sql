CREATE TABLE `admin_activity_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`admin_id` int NOT NULL,
	`activity_type` varchar(100) NOT NULL,
	`activity_category` varchar(50) NOT NULL,
	`description` text NOT NULL,
	`entity_type` varchar(50),
	`entity_id` int,
	`old_data` json,
	`new_data` json,
	`ip_address` varchar(45),
	`user_agent` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `admin_activity_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `admin_notification_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`template_key` varchar(100) NOT NULL,
	`template_type` enum('booking_confirmation','booking_reminder','booking_cancelled','payment_received','payment_reminder','subscription_expiring','subscription_expired','new_review','complaint_update','vendor_approved','vendor_suspended','promotional','system_announcement') NOT NULL,
	`title_ar` varchar(255) NOT NULL,
	`title_en` varchar(255),
	`body_ar` text NOT NULL,
	`body_en` text,
	`available_variables` json,
	`channels` json,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `admin_notification_templates_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_notification_templates_template_key_unique` UNIQUE(`template_key`)
);
--> statement-breakpoint
CREATE TABLE `admin_roles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_ar` varchar(100) NOT NULL,
	`description` text,
	`permissions` json,
	`is_system` boolean DEFAULT false,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `admin_roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_roles_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`role_id` int NOT NULL,
	`department` varchar(100),
	`job_title` varchar(100),
	`notify_on_new_vendor` boolean DEFAULT true,
	`notify_on_withdrawal` boolean DEFAULT true,
	`notify_on_complaint` boolean DEFAULT true,
	`is_active` boolean DEFAULT true,
	`last_active_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_users_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `banners` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`image_url` text NOT NULL,
	`mobile_image_url` text,
	`link_url` text,
	`link_target` enum('_self','_blank') DEFAULT '_self',
	`position` enum('home_hero','home_middle','category_top','search_results','checkout','popup') NOT NULL,
	`sort_order` int DEFAULT 0,
	`start_date` timestamp,
	`end_date` timestamp,
	`target_cities` json,
	`target_categories` json,
	`impressions` int DEFAULT 0,
	`clicks` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `banners_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `broadcast_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sent_by` int NOT NULL,
	`target_audience` enum('all_users','all_vendors','all_customers','active_vendors','inactive_vendors','premium_vendors','custom_segment') NOT NULL,
	`custom_segment` json,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`channels` json,
	`scheduled_at` timestamp,
	`sent_at` timestamp,
	`total_recipients` int DEFAULT 0,
	`delivered_count` int DEFAULT 0,
	`read_count` int DEFAULT 0,
	`click_count` int DEFAULT 0,
	`status` enum('draft','scheduled','sending','sent','cancelled','failed') NOT NULL DEFAULT 'draft',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `broadcast_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `commission_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commission_type` enum('global','category','vendor','subscription_plan') NOT NULL,
	`category_id` int,
	`vendor_id` int,
	`subscription_plan_id` int,
	`commission_rate` decimal(5,2) NOT NULL,
	`min_commission` decimal(10,2),
	`max_commission` decimal(10,2),
	`valid_from` timestamp,
	`valid_until` timestamp,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `commission_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `complaint_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`complaint_id` int NOT NULL,
	`sender_id` int NOT NULL,
	`sender_type` enum('complainant','defendant','admin','system') NOT NULL,
	`message` text NOT NULL,
	`attachments` json,
	`is_internal` boolean DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `complaint_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `complaints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`complainant_id` int NOT NULL,
	`complainant_type` enum('customer','vendor') NOT NULL,
	`against_id` int NOT NULL,
	`against_type` enum('customer','vendor','platform') NOT NULL,
	`booking_id` int,
	`service_id` int,
	`category` enum('service_quality','payment_issue','no_show','late_arrival','damage','fraud','communication','cancellation','other') NOT NULL,
	`subject` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`attachments` json,
	`status` enum('open','in_progress','awaiting_response','escalated','resolved','closed') NOT NULL DEFAULT 'open',
	`priority` enum('low','normal','high','critical') DEFAULT 'normal',
	`assigned_to` int,
	`assigned_at` timestamp,
	`resolution` enum('favor_complainant','favor_defendant','mutual_agreement','no_action','refund_issued','warning_issued','account_suspended'),
	`resolution_notes` text,
	`resolved_by` int,
	`resolved_at` timestamp,
	`sla_deadline` timestamp,
	`sla_breached` boolean DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `complaints_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `content_pages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(100) NOT NULL,
	`title_ar` varchar(255) NOT NULL,
	`title_en` varchar(255),
	`content_ar` text NOT NULL,
	`content_en` text,
	`meta_title_ar` varchar(255),
	`meta_title_en` varchar(255),
	`meta_description_ar` text,
	`meta_description_en` text,
	`is_published` boolean DEFAULT true,
	`last_modified_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `content_pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `content_pages_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `feature_flags` (
	`id` int AUTO_INCREMENT NOT NULL,
	`flag_key` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`is_enabled` boolean DEFAULT false,
	`target_type` enum('all','percentage','users','vendors','cities','subscription_plans') DEFAULT 'all',
	`target_percentage` int,
	`target_ids` json,
	`target_cities` json,
	`enabled_at` timestamp,
	`disabled_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feature_flags_id` PRIMARY KEY(`id`),
	CONSTRAINT `feature_flags_flag_key_unique` UNIQUE(`flag_key`)
);
--> statement-breakpoint
CREATE TABLE `platform_statistics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`period_type` enum('daily','weekly','monthly','yearly') NOT NULL,
	`period_date` timestamp NOT NULL,
	`total_users` int DEFAULT 0,
	`new_users` int DEFAULT 0,
	`active_users` int DEFAULT 0,
	`total_vendors` int DEFAULT 0,
	`new_vendors` int DEFAULT 0,
	`active_vendors` int DEFAULT 0,
	`verified_vendors` int DEFAULT 0,
	`total_services` int DEFAULT 0,
	`new_services` int DEFAULT 0,
	`active_services` int DEFAULT 0,
	`total_bookings` int DEFAULT 0,
	`completed_bookings` int DEFAULT 0,
	`cancelled_bookings` int DEFAULT 0,
	`total_revenue` decimal(14,2) DEFAULT '0.00',
	`total_commissions` decimal(14,2) DEFAULT '0.00',
	`total_withdrawals` decimal(14,2) DEFAULT '0.00',
	`total_refunds` decimal(14,2) DEFAULT '0.00',
	`active_subscriptions` int DEFAULT 0,
	`new_subscriptions` int DEFAULT 0,
	`cancelled_subscriptions` int DEFAULT 0,
	`subscription_revenue` decimal(14,2) DEFAULT '0.00',
	`total_reviews` int DEFAULT 0,
	`average_rating` decimal(3,2),
	`total_complaints` int DEFAULT 0,
	`resolved_complaints` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `platform_statistics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `review_moderation` (
	`id` int AUTO_INCREMENT NOT NULL,
	`review_id` int NOT NULL,
	`flag_reason` enum('spam','inappropriate','fake','offensive','irrelevant','vendor_report','auto_flagged') NOT NULL,
	`flagged_by` int,
	`flag_notes` text,
	`status` enum('pending','approved','rejected','edited') NOT NULL DEFAULT 'pending',
	`moderated_by` int,
	`moderated_at` timestamp,
	`moderation_notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `review_moderation_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_approval_queue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`vendor_id` int NOT NULL,
	`request_type` enum('new_service','update','reactivation') NOT NULL,
	`status` enum('pending','under_review','approved','rejected','needs_changes') NOT NULL DEFAULT 'pending',
	`reviewed_by` int,
	`reviewed_at` timestamp,
	`review_notes` text,
	`rejection_reason` text,
	`requested_changes` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_approval_queue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `system_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`setting_key` varchar(100) NOT NULL,
	`setting_value` text,
	`setting_type` enum('string','number','boolean','json') DEFAULT 'string',
	`category` varchar(50) NOT NULL,
	`label` varchar(255),
	`label_ar` varchar(255),
	`description` text,
	`is_editable` boolean DEFAULT true,
	`is_public` boolean DEFAULT false,
	`last_modified_by` int,
	`last_modified_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `system_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `system_settings_setting_key_unique` UNIQUE(`setting_key`)
);
--> statement-breakpoint
CREATE TABLE `vendor_approval_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`facility_id` int,
	`request_type` enum('new_registration','reactivation','upgrade','verification') NOT NULL,
	`business_name` varchar(255),
	`business_type` varchar(100),
	`commercial_register` varchar(50),
	`tax_number` varchar(50),
	`city` varchar(100),
	`documents` json,
	`status` enum('pending','under_review','approved','rejected','needs_info') NOT NULL DEFAULT 'pending',
	`reviewed_by` int,
	`reviewed_at` timestamp,
	`review_notes` text,
	`rejection_reason` text,
	`priority` enum('low','normal','high','urgent') DEFAULT 'normal',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_approval_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_tier_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`previous_tier_id` int,
	`new_tier_id` int NOT NULL,
	`reason` enum('promotion','demotion','manual','initial') NOT NULL,
	`notes` text,
	`changed_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vendor_tier_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_tiers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_ar` varchar(100) NOT NULL,
	`icon` varchar(50),
	`color` varchar(20),
	`min_bookings` int DEFAULT 0,
	`min_revenue` decimal(12,2),
	`min_rating` decimal(3,2),
	`min_months_active` int DEFAULT 0,
	`commission_discount` decimal(5,2),
	`priority_support` boolean DEFAULT false,
	`featured_listing` boolean DEFAULT false,
	`verified_badge` boolean DEFAULT false,
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vendor_tiers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_warnings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`warning_type` enum('policy_violation','quality_issue','customer_complaint','payment_issue','late_delivery','no_show','fraud_suspicion','other') NOT NULL,
	`reason` text NOT NULL,
	`complaint_id` int,
	`booking_id` int,
	`action_taken` enum('warning_only','temporary_suspension','feature_restriction','fine','permanent_ban') DEFAULT 'warning_only',
	`suspension_days` int,
	`fine_amount` decimal(10,2),
	`is_acknowledged` boolean DEFAULT false,
	`acknowledged_at` timestamp,
	`issued_by` int NOT NULL,
	`expires_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vendor_warnings_id` PRIMARY KEY(`id`)
);
