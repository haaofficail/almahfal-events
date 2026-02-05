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
CREATE TABLE `agreement_installments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agreement_id` int NOT NULL,
	`installment_number` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`due_date` timestamp NOT NULL,
	`status` enum('pending','paid','overdue','waived') NOT NULL DEFAULT 'pending',
	`paid_amount` decimal(10,2) DEFAULT '0.00',
	`paid_at` timestamp,
	`payment_method` varchar(50),
	`proof_id` int,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agreement_installments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
CREATE TABLE `audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`tenant_id` int,
	`action` varchar(100) NOT NULL,
	`entity_type` varchar(100) NOT NULL,
	`entity_id` int,
	`previous_value` json,
	`new_value` json,
	`metadata` json,
	`ip_address` varchar(45),
	`user_agent` text,
	`request_id` varchar(64),
	`status` enum('success','failure','warning') DEFAULT 'success',
	`error_message` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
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
CREATE TABLE `availability_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tenant_id` int NOT NULL,
	`catalog_item_id` int,
	`rule_type` enum('working_hours','blackout','slot','capacity') NOT NULL,
	`day_of_week` int,
	`start_time` varchar(10),
	`end_time` varchar(10),
	`start_date` timestamp,
	`end_date` timestamp,
	`slot_duration` int,
	`slot_interval` int,
	`max_bookings` int,
	`max_capacity` int,
	`is_active` boolean NOT NULL DEFAULT true,
	`reason` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `availability_rules_id` PRIMARY KEY(`id`)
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
CREATE TABLE `booked_slots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tenant_id` int NOT NULL,
	`catalog_item_id` int NOT NULL,
	`booking_id` int,
	`event_item_id` int,
	`start_time` timestamp NOT NULL,
	`end_time` timestamp NOT NULL,
	`slot_type` enum('booking','event','blocked','setup','teardown') DEFAULT 'booking',
	`status` enum('tentative','confirmed','cancelled') DEFAULT 'tentative',
	`quantity` int DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `booked_slots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookingAddons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookingId` int NOT NULL,
	`addonId` int NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`unitPrice` decimal(10,2) NOT NULL,
	`totalPrice` decimal(10,2) NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bookingAddons_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `booking_answers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`booking_id` int NOT NULL,
	`question_id` int NOT NULL,
	`answer_text` text,
	`answer_json` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `booking_answers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `booking_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`booking_id` int NOT NULL,
	`action` enum('created','confirmed','rejected','completed','cancelled','modified','payment_received','payment_refunded','task_added','task_updated','note_added') NOT NULL,
	`performed_by` int NOT NULL,
	`performed_by_role` enum('user','provider','admin') NOT NULL,
	`previous_value` text,
	`new_value` text,
	`notes` text,
	`ip_address` varchar(45),
	`user_agent` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `booking_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `booking_source_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`period_type` enum('daily','weekly','monthly') NOT NULL,
	`period_start` timestamp NOT NULL,
	`source_stats` json,
	`total_views` int DEFAULT 0,
	`total_bookings` int DEFAULT 0,
	`total_revenue` decimal(12,2) DEFAULT '0.00',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `booking_source_stats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceId` int NOT NULL,
	`userId` int NOT NULL,
	`providerId` int,
	`startDate` bigint NOT NULL,
	`endDate` bigint NOT NULL,
	`totalPrice` decimal(10,2) NOT NULL,
	`deposit` decimal(10,2),
	`depositRequired` boolean DEFAULT false,
	`depositAmount` decimal(10,2),
	`depositPercentage` int,
	`depositPaid` boolean DEFAULT false,
	`depositPaidAt` timestamp,
	`depositPaymentId` varchar(100),
	`remainingAmount` decimal(10,2),
	`remainingDueDate` timestamp,
	`remainingPaid` boolean DEFAULT false,
	`remainingPaidAt` timestamp,
	`remainingPaymentId` varchar(100),
	`remainingPaymentMethod` enum('online','cash','transfer'),
	`status` enum('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
	`paymentStatus` enum('pending','deposit_paid','paid','refunded') NOT NULL DEFAULT 'pending',
	`notes` text,
	`cancellationReason` text,
	`cancelledBy` int,
	`cancelledAt` timestamp,
	`refundAmount` decimal(10,2),
	`refundStatus` enum('none','pending','processed','rejected') NOT NULL DEFAULT 'none',
	`modificationHistory` text,
	`couponId` int,
	`discountAmount` decimal(10,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`)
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
CREATE TABLE `budget_drafts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`event_name` varchar(255),
	`event_date` timestamp,
	`guest_count` int DEFAULT 50,
	`template_id` varchar(100),
	`template_name` varchar(255),
	`budget_mode` enum('with_budget','without_budget') DEFAULT 'without_budget',
	`budget_level` enum('economic','balanced','premium'),
	`total_budget` decimal(12,2),
	`selected_tasks` text,
	`linked_offers` text,
	`estimated_total` decimal(12,2),
	`cost_per_guest` decimal(10,2),
	`status` enum('draft','converted','archived') NOT NULL DEFAULT 'draft',
	`converted_event_id` int,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `budget_drafts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `catalog_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tenant_id` int NOT NULL,
	`item_type` enum('service','product','rental','venue') NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_en` varchar(255),
	`description` text,
	`short_description` varchar(300),
	`category_id` int,
	`tags` json,
	`price` decimal(10,2) NOT NULL,
	`price_type` enum('fixed','per_hour','per_day','per_person','custom') DEFAULT 'fixed',
	`marketplace_price` decimal(10,2),
	`duration` int,
	`setup_time` int,
	`teardown_time` int,
	`capacity` int,
	`min_capacity` int,
	`area` int,
	`stock` int,
	`min_rental_days` int,
	`max_rental_days` int,
	`images` json,
	`features` json,
	`specifications` json,
	`visibility` enum('private','marketplace','both') DEFAULT 'both',
	`is_active` boolean NOT NULL DEFAULT true,
	`is_featured` boolean DEFAULT false,
	`rating` decimal(3,2) DEFAULT '0.00',
	`total_reviews` int DEFAULT 0,
	`total_bookings` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `catalog_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`nameAr` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`description` text,
	`icon` varchar(50),
	`image` text,
	`displayOrder` int DEFAULT 0,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `cities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_en` varchar(100),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`population` int,
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `cities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
CREATE TABLE `client_events_advanced` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`event_type` enum('wedding','birthday','graduation','corporate','baby_shower','engagement','anniversary','other') NOT NULL,
	`event_date` timestamp NOT NULL,
	`event_end_date` timestamp,
	`location` text,
	`city` varchar(100),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`expected_guests` int,
	`confirmed_guests` int DEFAULT 0,
	`total_budget` decimal(12,2),
	`spent_amount` decimal(12,2) DEFAULT '0.00',
	`template_id` int,
	`status` enum('planning','confirmed','in_progress','completed','cancelled') DEFAULT 'planning',
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `client_events_advanced_id` PRIMARY KEY(`id`)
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
	`delivery_date` timestamp,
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
CREATE TABLE `conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`customerId` int NOT NULL,
	`vendorId` int NOT NULL,
	`serviceId` int,
	`bookingId` int,
	`subject` varchar(255),
	`conversationStatus` enum('active','archived','blocked') NOT NULL DEFAULT 'active',
	`lastMessageAt` timestamp NOT NULL DEFAULT (now()),
	`customerUnreadCount` int NOT NULL DEFAULT 0,
	`vendorUnreadCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `couponUsage` (
	`id` int AUTO_INCREMENT NOT NULL,
	`couponId` int NOT NULL,
	`userId` int NOT NULL,
	`bookingId` int NOT NULL,
	`discountAmount` decimal(10,2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `couponUsage_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`description` text,
	`discountType` enum('percentage','fixed') NOT NULL,
	`discountValue` decimal(10,2) NOT NULL,
	`minOrderAmount` decimal(10,2) DEFAULT '0',
	`maxDiscountAmount` decimal(10,2),
	`usageLimit` int,
	`usageCount` int NOT NULL DEFAULT 0,
	`perUserLimit` int DEFAULT 1,
	`validFrom` timestamp NOT NULL,
	`validUntil` timestamp NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`applicableCategories` json,
	`applicableServices` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `coupons_id` PRIMARY KEY(`id`),
	CONSTRAINT `coupons_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `custom_field_answers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fieldId` int NOT NULL,
	`bookingId` int,
	`eventId` int,
	`userId` int NOT NULL,
	`textValue` text,
	`numberValue` decimal(10,2),
	`dateValue` timestamp,
	`selectedOptions` text,
	`locationValue` text,
	`fileUrl` varchar(500),
	`fileName` varchar(255),
	`calculatedPrice` decimal(10,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `custom_field_answers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `custom_fields` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceId` int,
	`facilityId` int,
	`label` varchar(255) NOT NULL,
	`labelEn` varchar(255),
	`fieldType` enum('text','number','date','dropdown','multi_select','location','image','file') NOT NULL,
	`customFieldScope` enum('booking','event','service') NOT NULL DEFAULT 'booking',
	`placeholder` varchar(255),
	`helperText` varchar(500),
	`options` text,
	`allowedTypes` varchar(255),
	`maxFileSize` int,
	`isPriced` boolean NOT NULL DEFAULT false,
	`fieldPricingType` enum('flat','per_unit') DEFAULT 'flat',
	`fieldPrice` decimal(10,2),
	`isRequired` boolean NOT NULL DEFAULT false,
	`isEnabled` boolean NOT NULL DEFAULT true,
	`displayOrder` int NOT NULL DEFAULT 0,
	`validationRules` text,
	`minValue` decimal(10,2),
	`maxValue` decimal(10,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `custom_fields_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `custom_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`base_template_id` int,
	`name` varchar(255) NOT NULL,
	`description` text,
	`event_type` enum('wedding','birthday','graduation','corporate','baby_shower','engagement','anniversary','other') NOT NULL,
	`custom_items` json,
	`custom_timeline` json,
	`custom_budget_distribution` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `custom_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customer_addresses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`address_type` enum('home','work','event','other') NOT NULL DEFAULT 'home',
	`address_label` varchar(100),
	`address_line1` text NOT NULL,
	`address_line2` text,
	`city` varchar(100) NOT NULL,
	`district` varchar(100),
	`postal_code` varchar(10),
	`country` varchar(50) DEFAULT 'SA',
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`delivery_instructions` text,
	`is_primary` boolean DEFAULT false,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customer_addresses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customer_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`preferred_event_types` json,
	`preferred_vendors` json,
	`preferred_cities` json,
	`budget_range_min` decimal(10,2),
	`budget_range_max` decimal(10,2),
	`style_preferences` json,
	`dietary_restrictions` json,
	`special_requirements` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customer_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `customer_preferences_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `customer_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`full_name_ar` varchar(200),
	`full_name_en` varchar(200),
	`gender` enum('male','female'),
	`date_of_birth` timestamp,
	`national_id` varchar(10),
	`secondary_phone` varchar(20),
	`whatsapp_number` varchar(20),
	`preferred_language` enum('ar','en') DEFAULT 'ar',
	`preferred_contact_method` enum('phone','whatsapp','email','sms') DEFAULT 'whatsapp',
	`notification_settings` json,
	`completion_percentage` int DEFAULT 0,
	`internal_notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customer_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `customer_profiles_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `distance_pricing_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`is_enabled` boolean DEFAULT false,
	`origin_address` text,
	`origin_lat` decimal(10,8),
	`origin_lng` decimal(11,8),
	`origin_city` varchar(100),
	`free_distance_km` decimal(6,2) DEFAULT '0.00',
	`pricing_tiers` json,
	`max_distance_km` decimal(6,2),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `distance_pricing_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `distance_pricing_settings_vendor_id_unique` UNIQUE(`vendor_id`)
);
--> statement-breakpoint
CREATE TABLE `event_guests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`phone` varchar(20),
	`email` varchar(255),
	`relationship` varchar(100),
	`side` enum('groom','bride','both','other') DEFAULT 'both',
	`status` enum('invited','confirmed','declined','pending') DEFAULT 'pending',
	`plus_ones` int DEFAULT 0,
	`confirmed_plus_ones` int DEFAULT 0,
	`table_number` int,
	`seat_number` int,
	`dietary_restrictions` varchar(255),
	`notes` text,
	`invitation_sent_at` timestamp,
	`invitation_method` enum('sms','whatsapp','email','manual'),
	`response_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_guests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`tenant_id` int NOT NULL,
	`catalog_item_id` int NOT NULL,
	`category` enum('venue','catering','decoration','photography','music','beauty','rental','other') NOT NULL,
	`start_time` timestamp NOT NULL,
	`end_time` timestamp NOT NULL,
	`setup_time` timestamp,
	`teardown_time` timestamp,
	`quantity` int DEFAULT 1,
	`unit_price` decimal(10,2) NOT NULL,
	`total_price` decimal(10,2) NOT NULL,
	`status` enum('pending','confirmed','rejected','completed','cancelled') DEFAULT 'pending',
	`booking_id` int,
	`notes` text,
	`vendor_notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
CREATE TABLE `event_rsvp` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`phone` varchar(20),
	`email` varchar(255),
	`status` enum('attending','declined','maybe') NOT NULL,
	`guest_count` int DEFAULT 0,
	`notes` text,
	`ip_address` varchar(45),
	`user_agent` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_rsvp_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_share_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`share_slug` varchar(50) NOT NULL,
	`cover_image` varchar(500),
	`theme_color` varchar(20) DEFAULT '#8B1538',
	`is_public` boolean DEFAULT false,
	`show_countdown` boolean DEFAULT true,
	`show_location` boolean DEFAULT true,
	`show_tasks` boolean DEFAULT false,
	`custom_message` text,
	`view_count` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `event_share_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `event_share_settings_event_id_unique` UNIQUE(`event_id`),
	CONSTRAINT `event_share_settings_share_slug_unique` UNIQUE(`share_slug`)
);
--> statement-breakpoint
CREATE TABLE `event_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_en` varchar(255),
	`description` text,
	`icon` varchar(100),
	`color` varchar(20),
	`category` varchar(100) DEFAULT 'other',
	`default_budget` decimal(12,2) DEFAULT '0',
	`default_guest_count` int DEFAULT 0,
	`default_duration` int DEFAULT 1,
	`tasks` json,
	`checklist` json,
	`suggested_services` json,
	`is_public` boolean DEFAULT false,
	`created_by` int,
	`usage_count` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`sort_order` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `event_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_templates_advanced` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_en` varchar(255),
	`description` text,
	`event_type_adv` enum('wedding','birthday','graduation','corporate','baby_shower','engagement','anniversary','other') NOT NULL,
	`cover_image` varchar(500),
	`suggested_items` json,
	`suggested_timeline` json,
	`budget_distribution` json,
	`is_active` boolean NOT NULL DEFAULT true,
	`is_default` boolean DEFAULT false,
	`usage_count` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_templates_advanced_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_timeline` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`event_item_id` int,
	`time` timestamp NOT NULL,
	`end_time` timestamp,
	`activity` varchar(255) NOT NULL,
	`description` text,
	`assigned_to_tenant_id` int,
	`assigned_to_name` varchar(255),
	`status` enum('pending','in_progress','completed','skipped') DEFAULT 'pending',
	`sort_order` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `event_timeline_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_websites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`user_id` int NOT NULL,
	`slug` varchar(100) NOT NULL,
	`title` varchar(255) NOT NULL,
	`subtitle` varchar(500),
	`description` text,
	`theme` varchar(50) NOT NULL DEFAULT 'elegant',
	`primary_color` varchar(20) DEFAULT '#7C3AED',
	`secondary_color` varchar(20) DEFAULT '#3B82F6',
	`cover_image` text,
	`logo_image` text,
	`welcome_message` text,
	`schedule_text` text,
	`location_text` text,
	`dresscode_text` text,
	`show_guest_list` boolean NOT NULL DEFAULT false,
	`show_timeline` boolean NOT NULL DEFAULT true,
	`show_location` boolean NOT NULL DEFAULT true,
	`show_rsvp` boolean NOT NULL DEFAULT true,
	`show_gallery` boolean NOT NULL DEFAULT true,
	`is_published` boolean NOT NULL DEFAULT false,
	`is_password_protected` boolean NOT NULL DEFAULT false,
	`password` varchar(255),
	`views_count` int NOT NULL DEFAULT 0,
	`rsvp_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`published_at` timestamp,
	CONSTRAINT `event_websites_id` PRIMARY KEY(`id`),
	CONSTRAINT `event_websites_event_id_unique` UNIQUE(`event_id`),
	CONSTRAINT `event_websites_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `external_bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`facility_id` int NOT NULL,
	`source` enum('qr','bio','link','manual','whatsapp','phone','instagram','previous_client','other_platform') NOT NULL,
	`customer_name` varchar(200) NOT NULL,
	`customer_phone` varchar(20) NOT NULL,
	`customer_email` varchar(320),
	`customer_id` int,
	`service_id` int,
	`service_name` varchar(200),
	`booking_date` timestamp NOT NULL,
	`start_time` varchar(10),
	`end_time` varchar(10),
	`total_price` decimal(10,2) NOT NULL,
	`deposit_amount` decimal(10,2) DEFAULT '0.00',
	`deposit_paid` boolean DEFAULT false,
	`deposit_paid_at` timestamp,
	`distance_fee` decimal(10,2) DEFAULT '0.00',
	`distance_km` decimal(6,2),
	`status` enum('pending','confirmed','in_progress','completed','cancelled','no_show') NOT NULL DEFAULT 'pending',
	`notes` text,
	`internal_notes` text,
	`internal_booking_id` int,
	`invoice_id` int,
	`invoice_sent_at` timestamp,
	`invoice_sent_via` varchar(20),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `external_bookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`nameEn` varchar(255),
	`slug` varchar(255),
	`description` text,
	`shortDescription` varchar(300),
	`logo` varchar(500),
	`coverImage` varchar(500),
	`gallery` text,
	`phone` varchar(20),
	`whatsapp` varchar(20),
	`email` varchar(255),
	`website` varchar(255),
	`instagram` varchar(100),
	`twitter` varchar(100),
	`address` text,
	`city` varchar(100),
	`region` varchar(100),
	`latitude` varchar(50),
	`longitude` varchar(50),
	`commercialRegister` varchar(50),
	`taxNumber` varchar(50),
	`categoryId` int,
	`rating` decimal(3,2) DEFAULT '0.00',
	`totalReviews` int DEFAULT 0,
	`totalBookings` int DEFAULT 0,
	`isVerified` boolean DEFAULT false,
	`isFeatured` boolean DEFAULT false,
	`marketplaceEnabled` boolean DEFAULT false,
	`marketplaceEnabledAt` timestamp,
	`marketplaceEnabledBy` int,
	`isActive` boolean NOT NULL DEFAULT true,
	`bankName` varchar(100),
	`bankAccountName` varchar(255),
	`bankAccountNumber` varchar(50),
	`iban` varchar(34),
	`swiftCode` varchar(20),
	`bankVerified` boolean DEFAULT false,
	`workingHours` text,
	`socialMedia` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilities_id` PRIMARY KEY(`id`),
	CONSTRAINT `facilities_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `facilityAvailability` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`serviceId` int,
	`dayOfWeek` int,
	`specificDate` timestamp,
	`startTime` varchar(10),
	`endTime` varchar(10),
	`isAvailable` boolean NOT NULL DEFAULT true,
	`maxBookings` int DEFAULT 1,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityAvailability_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilityEmployees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`userId` int NOT NULL,
	`roleId` int,
	`jobTitle` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityEmployees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilityRoles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`isDefault` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityRoles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facilityServices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`serviceId` int NOT NULL,
	`customPrice` varchar(20),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facilityServices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `favorites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`serviceId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favorites_id` PRIMARY KEY(`id`)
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
CREATE TABLE `field_guidance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`field_key` varchar(100) NOT NULL,
	`entity_type` varchar(50) NOT NULL,
	`business_type` enum('salon','venue','kosha','catering','photography','rental','store','all') DEFAULT 'all',
	`mode` enum('private','marketplace','all') DEFAULT 'all',
	`label` varchar(100) NOT NULL,
	`placeholder` varchar(255),
	`helper_text` varchar(500),
	`example` varchar(255),
	`tooltip` text,
	`validation_message` varchar(500),
	`sort_order` int DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `field_guidance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gift_cards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(200) NOT NULL,
	`description` text,
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'SAR',
	`validity_days` int NOT NULL DEFAULT 365,
	`is_active` boolean NOT NULL DEFAULT true,
	`visibility` varchar(20) NOT NULL DEFAULT 'all',
	`image_url` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gift_cards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ical_blocked_dates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`feed_id` int NOT NULL,
	`service_id` int NOT NULL,
	`external_uid` varchar(255),
	`summary` varchar(500),
	`start_date` bigint NOT NULL,
	`end_date` bigint NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ical_blocked_dates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ical_export_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`service_id` int,
	`token` varchar(64) NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`access_count` int DEFAULT 0,
	`last_access_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ical_export_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `ical_export_tokens_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `ical_feeds` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`service_id` int,
	`name` varchar(100) NOT NULL,
	`feed_url` text NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`last_sync_at` timestamp,
	`last_sync_status` enum('success','failed','pending') DEFAULT 'pending',
	`last_sync_error` text,
	`sync_count` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ical_feeds_id` PRIMARY KEY(`id`)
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
CREATE TABLE `invoiceItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoiceId` int NOT NULL,
	`serviceId` int,
	`description` text NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`unitPrice` varchar(20) NOT NULL,
	`total` varchar(20) NOT NULL,
	CONSTRAINT `invoiceItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`customerId` int NOT NULL,
	`bookingId` int,
	`quoteId` int,
	`invoiceNumber` varchar(50) NOT NULL,
	`title` varchar(255),
	`subtotal` varchar(20) NOT NULL,
	`discount` varchar(20) DEFAULT '0',
	`tax` varchar(20) DEFAULT '0',
	`total` varchar(20) NOT NULL,
	`paidAmount` varchar(20) DEFAULT '0',
	`status` enum('draft','sent','paid','partial','overdue','cancelled') NOT NULL DEFAULT 'draft',
	`dueDate` timestamp,
	`paidAt` timestamp,
	`notes` text,
	`createdById` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `loyaltyPoints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`points` int NOT NULL DEFAULT 0,
	`lifetimePoints` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `loyaltyPoints_id` PRIMARY KEY(`id`),
	CONSTRAINT `loyaltyPoints_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `loyaltyTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`points` int NOT NULL,
	`type` enum('earn','redeem','expire','admin_adjust') NOT NULL,
	`source` varchar(100) NOT NULL,
	`referenceId` int,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `loyaltyTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `magic_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token` varchar(64) NOT NULL,
	`email` varchar(320) NOT NULL,
	`user_id` int,
	`is_used` boolean NOT NULL DEFAULT false,
	`used_at` timestamp,
	`expires_at` timestamp NOT NULL,
	`ip_address` varchar(45),
	`user_agent` text,
	`used_ip_address` varchar(45),
	`used_user_agent` text,
	`device_fingerprint` varchar(64),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `magic_links_id` PRIMARY KEY(`id`),
	CONSTRAINT `magic_links_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `marketplace_offers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`facility_id` int,
	`service_id` int,
	`title` varchar(200) NOT NULL,
	`description` text,
	`original_price` decimal(10,2),
	`discounted_price` decimal(10,2) NOT NULL,
	`discount_percent` int,
	`valid_from` timestamp NOT NULL,
	`valid_until` timestamp NOT NULL,
	`max_redemptions` int,
	`current_redemptions` int DEFAULT 0,
	`terms` text,
	`images` text,
	`image_url` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`is_featured` boolean DEFAULT false,
	`view_count` int DEFAULT 0,
	`is_pinned` boolean DEFAULT false,
	`pinned_at` timestamp,
	`pinned_by` int,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`moderated_by` int,
	`moderated_at` timestamp,
	`rejection_reason` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `marketplace_offers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `marketplace_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`facility_id` int,
	`status` enum('active','expired','cancelled','pending') NOT NULL DEFAULT 'pending',
	`start_date` timestamp NOT NULL,
	`end_date` timestamp NOT NULL,
	`auto_renew` boolean DEFAULT false,
	`price` decimal(10,2) NOT NULL,
	`last_payment_id` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `marketplace_subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `message_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int,
	`recipient_phone` varchar(20),
	`recipient_email` varchar(320),
	`message_type` enum('booking_confirmation','booking_reminder','invoice','payment_confirmation','cancellation','custom') NOT NULL,
	`channel` enum('sms','whatsapp','email') NOT NULL,
	`subject` varchar(200),
	`content` text NOT NULL,
	`status` enum('pending','sent','delivered','failed') NOT NULL DEFAULT 'pending',
	`sent_at` timestamp,
	`delivered_at` timestamp,
	`failure_reason` text,
	`booking_id` int,
	`external_booking_id` int,
	`invoice_id` int,
	`external_message_id` varchar(100),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `message_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messageTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`type` enum('sms','whatsapp','email') NOT NULL,
	`purpose` enum('booking_confirmation','payment_reminder','task_reminder','custom') NOT NULL,
	`subject` varchar(255),
	`content` text NOT NULL,
	`variables` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messageTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`conversationId` int NOT NULL,
	`senderId` int NOT NULL,
	`senderType` enum('customer','vendor','system') NOT NULL DEFAULT 'customer',
	`content` text NOT NULL,
	`messageType` enum('text','image','file','booking_request','booking_confirmed','booking_cancelled','system') NOT NULL DEFAULT 'text',
	`fileUrl` varchar(500),
	`fileName` varchar(255),
	`referenceId` int,
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`isDeleted` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `microsite_services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`microsite_id` int NOT NULL,
	`service_id` int NOT NULL,
	`sort_order` int DEFAULT 0,
	`is_visible` boolean DEFAULT true,
	`custom_name` varchar(200),
	`custom_description` text,
	`custom_price` decimal(10,2),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `microsite_services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notificationLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`notificationId` int,
	`userId` int NOT NULL,
	`channel` enum('in_app','email','whatsapp','push','sms') NOT NULL,
	`status` enum('pending','sent','delivered','failed','bounced') NOT NULL DEFAULT 'pending',
	`recipient` varchar(320),
	`errorMessage` text,
	`sentAt` timestamp,
	`deliveredAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notificationLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notificationPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`inAppEnabled` boolean NOT NULL DEFAULT true,
	`inAppSound` boolean NOT NULL DEFAULT true,
	`emailEnabled` boolean NOT NULL DEFAULT true,
	`emailBookings` boolean NOT NULL DEFAULT true,
	`emailPayments` boolean NOT NULL DEFAULT true,
	`emailPromotions` boolean NOT NULL DEFAULT true,
	`emailReminders` boolean NOT NULL DEFAULT true,
	`whatsappEnabled` boolean NOT NULL DEFAULT true,
	`whatsappBookings` boolean NOT NULL DEFAULT true,
	`whatsappReminders` boolean NOT NULL DEFAULT true,
	`pushEnabled` boolean NOT NULL DEFAULT true,
	`pushBookings` boolean NOT NULL DEFAULT true,
	`pushPromotions` boolean NOT NULL DEFAULT false,
	`smsEnabled` boolean NOT NULL DEFAULT false,
	`smsBookings` boolean NOT NULL DEFAULT false,
	`smsReminders` boolean NOT NULL DEFAULT false,
	`quietHoursEnabled` boolean NOT NULL DEFAULT false,
	`quietHoursStart` varchar(5),
	`quietHoursEnd` varchar(5),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notificationPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `notificationPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `notificationTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`type` varchar(50) NOT NULL,
	`titleAr` varchar(200) NOT NULL,
	`titleEn` varchar(200),
	`bodyAr` text NOT NULL,
	`bodyEn` text,
	`emailSubject` varchar(200),
	`emailHtml` text,
	`whatsappTemplate` text,
	`smsTemplate` text,
	`variables` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notificationTemplates_id` PRIMARY KEY(`id`),
	CONSTRAINT `notificationTemplates_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`message` text NOT NULL,
	`type` enum('booking_created','booking_confirmed','booking_cancelled','booking_reminder','payment_success','payment_failed','payment_refund','payment_proof_uploaded','payment_verified','payment_rejected','review_request','review_reply','promotion','announcement','system','custom') NOT NULL,
	`priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
	`channels` text,
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`relatedId` int,
	`metadata` text,
	`actionUrl` text,
	`imageUrl` text,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `otp_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`phone` varchar(20) NOT NULL,
	`code` varchar(6) NOT NULL,
	`type` enum('register','login','reset') NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`isUsed` boolean DEFAULT false,
	`attempts` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `otp_codes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `package_services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`package_id` int NOT NULL,
	`service_id` int NOT NULL,
	`sessions_included` int NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `package_services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payment_agreements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`booking_id` int NOT NULL,
	`customer_id` int NOT NULL,
	`vendor_id` int NOT NULL,
	`facility_id` int NOT NULL,
	`total_amount` decimal(10,2) NOT NULL,
	`paid_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
	`remaining_amount` decimal(10,2) NOT NULL,
	`payment_method` enum('cash','bank_transfer','installments','check','deferred','mixed') NOT NULL,
	`status` enum('pending','partial','completed','disputed','cancelled') NOT NULL DEFAULT 'pending',
	`installments_count` int,
	`installment_amount` decimal(10,2),
	`installment_frequency` enum('weekly','monthly','custom'),
	`terms` text,
	`notes` text,
	`vendor_notes` text,
	`customer_agreed_at` timestamp,
	`vendor_agreed_at` timestamp,
	`agreement_hash` varchar(64),
	`due_date` timestamp,
	`completed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payment_agreements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
CREATE TABLE `payment_proofs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agreement_id` int NOT NULL,
	`installment_id` int,
	`uploaded_by` int NOT NULL,
	`uploader_role` enum('customer','vendor') NOT NULL,
	`type` enum('receipt','transfer_proof','check_image','invoice','other') NOT NULL,
	`file_url` text NOT NULL,
	`file_key` varchar(255) NOT NULL,
	`file_name` varchar(255),
	`file_size` int,
	`mime_type` varchar(100),
	`amount` decimal(10,2),
	`payment_date` timestamp,
	`status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
	`verified_by` int,
	`verified_at` timestamp,
	`rejection_reason` text,
	`notes` text,
	`vendor_notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payment_proofs_id` PRIMARY KEY(`id`)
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
CREATE TABLE `payment_timeline` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agreement_id` int NOT NULL,
	`event_type` enum('agreement_created','proof_uploaded','proof_verified','proof_rejected','installment_paid','payment_completed','dispute_opened','dispute_resolved','agreement_cancelled') NOT NULL,
	`actor_id` int,
	`actor_role` enum('customer','vendor','admin','system'),
	`amount` decimal(10,2),
	`description` text,
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payment_timeline_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookingId` int NOT NULL,
	`userId` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`method` varchar(50) NOT NULL,
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`transactionId` varchar(255),
	`hyperPayId` varchar(255),
	`hyperPayStatus` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `peak_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int,
	`service_id` int,
	`start_time` varchar(10) NOT NULL,
	`end_time` varchar(10) NOT NULL,
	`price_multiplier` decimal(4,2) DEFAULT '1.00',
	`fixed_price` decimal(10,2),
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `peak_pricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(100) NOT NULL,
	`name` varchar(255) NOT NULL,
	`nameAr` varchar(255),
	`category` varchar(100),
	`description` text,
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `permissions_code_unique` UNIQUE(`code`)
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
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`user_id` int NOT NULL,
	`category_id` int,
	`name` varchar(200) NOT NULL,
	`description` text,
	`price` decimal(10,2) NOT NULL,
	`compare_at_price` decimal(10,2),
	`currency` varchar(3) NOT NULL DEFAULT 'SAR',
	`sku` varchar(100),
	`stock_quantity` int NOT NULL DEFAULT 0,
	`track_inventory` boolean NOT NULL DEFAULT true,
	`allow_backorder` boolean NOT NULL DEFAULT false,
	`weight` decimal(10,2),
	`requires_shipping` boolean NOT NULL DEFAULT true,
	`is_active` boolean NOT NULL DEFAULT true,
	`visibility` varchar(20) NOT NULL DEFAULT 'all',
	`image_url` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `push_notifications_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`target_role` enum('all','user','provider','admin'),
	`title` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`data` json,
	`type` enum('booking_new','booking_confirmed','booking_cancelled','payment_success','payment_failed','reminder','subscription_expiring','subscription_expired','general','promo') NOT NULL,
	`status` enum('pending','sent','failed','partial') NOT NULL DEFAULT 'pending',
	`sent_count` int DEFAULT 0,
	`failed_count` int DEFAULT 0,
	`error_message` text,
	`sent_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`sent_at` timestamp,
	CONSTRAINT `push_notifications_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pushSubscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`endpoint` text NOT NULL,
	`keys` text NOT NULL,
	`userAgent` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`lastUsedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pushSubscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `push_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token` varchar(255) NOT NULL,
	`platform` enum('ios','android','web') NOT NULL,
	`device_name` varchar(100),
	`is_active` boolean NOT NULL DEFAULT true,
	`last_used_at` timestamp DEFAULT (now()),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `push_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `push_tokens_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `quoteItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`quoteId` int NOT NULL,
	`serviceId` int,
	`description` text NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`unitPrice` varchar(20) NOT NULL,
	`total` varchar(20) NOT NULL,
	CONSTRAINT `quoteItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `quotes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facilityId` int NOT NULL,
	`customerId` int NOT NULL,
	`quoteNumber` varchar(50) NOT NULL,
	`title` varchar(255),
	`description` text,
	`subtotal` varchar(20) NOT NULL,
	`discount` varchar(20) DEFAULT '0',
	`tax` varchar(20) DEFAULT '0',
	`total` varchar(20) NOT NULL,
	`status` enum('draft','sent','accepted','rejected','expired') NOT NULL DEFAULT 'draft',
	`validUntil` timestamp,
	`notes` text,
	`createdById` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `quotes_id` PRIMARY KEY(`id`)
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
CREATE TABLE `referrals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrerId` int NOT NULL,
	`referredUserId` int NOT NULL,
	`status` enum('pending','completed','rewarded') NOT NULL DEFAULT 'pending',
	`rewardGiven` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	CONSTRAINT `referrals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `regions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_en` varchar(100),
	`code` varchar(10) NOT NULL,
	`sort_order` int DEFAULT 0,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `regions_id` PRIMARY KEY(`id`),
	CONSTRAINT `regions_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `reviewImages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reviewId` int NOT NULL,
	`imageUrl` text NOT NULL,
	`displayOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reviewImages_id` PRIMARY KEY(`id`)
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
CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceId` int NOT NULL,
	`facilityId` int,
	`userId` int NOT NULL,
	`bookingId` int,
	`rating` int NOT NULL,
	`comment` text,
	`response` text,
	`responseAt` timestamp,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`moderatedBy` int,
	`moderatedAt` timestamp,
	`rejectionReason` text,
	`isVerifiedPurchase` boolean DEFAULT false,
	`helpfulCount` int DEFAULT 0,
	`reportCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `revoked_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`session_id` varchar(64) NOT NULL,
	`user_id` int NOT NULL,
	`reason` varchar(100),
	`revoked_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp NOT NULL,
	CONSTRAINT `revoked_tokens_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rewards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`titleAr` varchar(200) NOT NULL,
	`description` text,
	`pointsCost` int NOT NULL,
	`rewardType` enum('discount_percentage','discount_fixed','free_service','upgrade') NOT NULL,
	`rewardValue` varchar(100) NOT NULL,
	`minTierLevel` enum('bronze','silver','gold','platinum') DEFAULT 'bronze',
	`isActive` boolean NOT NULL DEFAULT true,
	`expiryDays` int,
	`usageLimit` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rewards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rolePermissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roleId` int NOT NULL,
	`permissionId` int NOT NULL,
	CONSTRAINT `rolePermissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `seasonal_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int,
	`service_id` int,
	`name` varchar(100) NOT NULL,
	`start_date` timestamp NOT NULL,
	`end_date` timestamp NOT NULL,
	`price_multiplier` decimal(4,2) DEFAULT '1.00',
	`fixed_price` decimal(10,2),
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `seasonal_pricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `serviceAddons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceId` int,
	`categoryId` int,
	`facilityId` int,
	`name` varchar(200) NOT NULL,
	`nameAr` varchar(200),
	`description` text,
	`image` varchar(500),
	`addonPricingType` enum('flat','per_unit','per_day') NOT NULL DEFAULT 'flat',
	`price` decimal(10,2) NOT NULL,
	`minQty` int NOT NULL DEFAULT 0,
	`maxQty` int NOT NULL DEFAULT 100,
	`defaultQty` int NOT NULL DEFAULT 0,
	`isRequired` boolean NOT NULL DEFAULT false,
	`isAvailable` boolean NOT NULL DEFAULT true,
	`displayOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `serviceAddons_id` PRIMARY KEY(`id`)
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
CREATE TABLE `service_deposit_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`is_enabled` boolean NOT NULL DEFAULT false,
	`deposit_type` varchar(20) NOT NULL DEFAULT 'percentage',
	`deposit_value` decimal(10,2) NOT NULL DEFAULT '0',
	`min_deposit` decimal(10,2),
	`max_deposit` decimal(10,2),
	`refund_policy` varchar(50) DEFAULT 'full',
	`refund_percentage` decimal(5,2) DEFAULT '100',
	`refund_deadline_hours` int DEFAULT 24,
	`customer_note` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_deposit_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `service_deposit_settings_service_id_unique` UNIQUE(`service_id`)
);
--> statement-breakpoint
CREATE TABLE `service_discounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`discount_type` varchar(20) NOT NULL,
	`discount_value` decimal(10,2) NOT NULL,
	`name` varchar(200),
	`description` text,
	`min_quantity` int,
	`min_days` int,
	`valid_from` timestamp,
	`valid_to` timestamp,
	`max_usage` int,
	`current_usage` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_discounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_gallery` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`image_url` text NOT NULL,
	`thumbnail_url` text,
	`title` varchar(200),
	`alt_text` varchar(200),
	`caption` text,
	`image_type` varchar(20) DEFAULT 'gallery',
	`display_order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`width` int,
	`height` int,
	`file_size` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `service_gallery_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `serviceImages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceId` int NOT NULL,
	`imageUrl` text NOT NULL,
	`isPrimary` boolean NOT NULL DEFAULT false,
	`displayOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `serviceImages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_metadata` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`sku` varchar(100),
	`barcode` varchar(100),
	`pricing_terms` text,
	`brand` varchar(200),
	`model` varchar(200),
	`manufacturer` varchar(200),
	`weight` decimal(10,2),
	`weight_unit` varchar(10) DEFAULT 'kg',
	`length` decimal(10,2),
	`width` decimal(10,2),
	`height` decimal(10,2),
	`dimension_unit` varchar(10) DEFAULT 'cm',
	`stock_quantity` int,
	`low_stock_threshold` int,
	`track_inventory` boolean NOT NULL DEFAULT false,
	`tags` text,
	`custom_attributes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_metadata_id` PRIMARY KEY(`id`),
	CONSTRAINT `service_metadata_service_id_unique` UNIQUE(`service_id`)
);
--> statement-breakpoint
CREATE TABLE `service_offers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`facility_id` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`original_price` decimal(10,2),
	`offer_price` decimal(10,2) NOT NULL,
	`discount_percentage` int,
	`event_types` json,
	`min_guests` int,
	`max_guests` int,
	`duration_hours` int,
	`includes` json,
	`terms` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`is_featured` boolean NOT NULL DEFAULT false,
	`valid_from` date,
	`valid_until` date,
	`max_bookings` int,
	`current_bookings` int NOT NULL DEFAULT 0,
	`views_count` int NOT NULL DEFAULT 0,
	`sale_type` varchar(50) NOT NULL DEFAULT 'outside_mahfal',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_offers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(200) NOT NULL,
	`description` text,
	`price` decimal(10,2) NOT NULL,
	`original_price` decimal(10,2),
	`currency` varchar(3) NOT NULL DEFAULT 'SAR',
	`sessions_count` int NOT NULL DEFAULT 1,
	`validity_days` int NOT NULL DEFAULT 30,
	`is_active` boolean NOT NULL DEFAULT true,
	`visibility` varchar(20) NOT NULL DEFAULT 'all',
	`image_url` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`question_type` varchar(50) NOT NULL,
	`question_text` varchar(500) NOT NULL,
	`question_text_en` varchar(500),
	`help_text` varchar(500),
	`options` text,
	`is_required` boolean NOT NULL DEFAULT false,
	`min_value` int,
	`max_value` int,
	`min_length` int,
	`max_length` int,
	`display_order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `serviceTags` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceId` int NOT NULL,
	`categoryId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `serviceTags_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `service_visibility_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_id` int NOT NULL,
	`visibility` varchar(20) NOT NULL DEFAULT 'all',
	`show_in_search` boolean NOT NULL DEFAULT true,
	`show_price` boolean NOT NULL DEFAULT true,
	`show_availability` boolean NOT NULL DEFAULT true,
	`meta_title` varchar(200),
	`meta_description` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `service_visibility_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `service_visibility_settings_service_id_unique` UNIQUE(`service_id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`facilityId` int,
	`categoryId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`supplierName` varchar(100) NOT NULL,
	`supplierPhone` varchar(20) NOT NULL,
	`supplierEmail` varchar(320),
	`pricePerDay` decimal(10,2) NOT NULL,
	`pricePerHour` decimal(10,2),
	`deposit` decimal(10,2),
	`location` text NOT NULL,
	`city` varchar(100) NOT NULL,
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`capacity` int,
	`features` text,
	`isAvailable` boolean NOT NULL DEFAULT true,
	`rating` decimal(3,2) DEFAULT '0.00',
	`totalReviews` int NOT NULL DEFAULT 0,
	`totalBookings` int NOT NULL DEFAULT 0,
	`sale_type` varchar(50) NOT NULL DEFAULT 'outside_mahfal',
	`isPinned` boolean DEFAULT false,
	`pinnedAt` timestamp,
	`pinnedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscription_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`subscription_id` int NOT NULL,
	`user_id` int NOT NULL,
	`plan_id` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(10) NOT NULL DEFAULT 'SAR',
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`payment_method` varchar(50),
	`transaction_id` varchar(255),
	`gateway_response` text,
	`invoice_number` varchar(50),
	`paid_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `subscription_payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscription_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_ar` varchar(100) NOT NULL,
	`description` text,
	`description_ar` text,
	`target_role` enum('provider','user','all') NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`yearly_price` decimal(10,2),
	`currency` varchar(10) NOT NULL DEFAULT 'SAR',
	`features` text,
	`limits` text,
	`is_popular` boolean DEFAULT false,
	`is_active` boolean NOT NULL DEFAULT true,
	`display_order` int DEFAULT 0,
	`trial_days` int DEFAULT 0,
	`marketplace_access` boolean DEFAULT false,
	`max_facilities` int DEFAULT 1,
	`max_services` int DEFAULT 10,
	`max_employees` int DEFAULT 5,
	`max_offers_per_month` int DEFAULT 3,
	`has_advanced_reports` boolean DEFAULT false,
	`has_api_access` boolean DEFAULT false,
	`support_level` enum('basic','priority','vip','dedicated') DEFAULT 'basic',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `subscription_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscription_products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(200) NOT NULL,
	`description` text,
	`price` decimal(10,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'SAR',
	`billing_cycle` varchar(20) NOT NULL,
	`billing_interval` int NOT NULL DEFAULT 1,
	`trial_days` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`visibility` varchar(20) NOT NULL DEFAULT 'all',
	`image_url` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscription_products_id` PRIMARY KEY(`id`)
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
CREATE TABLE `task_category_mappings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_category_id` int NOT NULL,
	`service_category_id` int NOT NULL,
	`priority` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `task_category_mappings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`action` enum('created','status_changed','assigned','unassigned','due_date_changed','note_added','attachment_added','completed','blocked','unblocked') NOT NULL,
	`performed_by` int NOT NULL,
	`performed_by_role` enum('user','provider','admin') NOT NULL,
	`previous_value` text,
	`new_value` text,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `task_history_id` PRIMARY KEY(`id`)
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
CREATE TABLE `task_offer_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`offer_id` int NOT NULL,
	`event_id` int NOT NULL,
	`user_id` int NOT NULL,
	`offer_title` varchar(200),
	`offer_price` decimal(10,2),
	`original_price` decimal(10,2),
	`discount_percent` int,
	`facility_id` int,
	`facility_name` varchar(200),
	`status` enum('selected','booked','cancelled') NOT NULL DEFAULT 'selected',
	`booking_id` int,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `task_offer_links_id` PRIMARY KEY(`id`)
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
CREATE TABLE `tax_invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoice_number` varchar(50) NOT NULL,
	`vendor_id` int NOT NULL,
	`customer_id` int NOT NULL,
	`booking_id` int,
	`invoice_type` enum('standard','simplified','credit_note','debit_note') NOT NULL DEFAULT 'simplified',
	`subtotal` decimal(10,2) NOT NULL,
	`discount_amount` decimal(10,2) DEFAULT '0.00',
	`vat_rate` decimal(5,2) DEFAULT '15.00',
	`vat_amount` decimal(10,2) NOT NULL,
	`total_amount` decimal(10,2) NOT NULL,
	`currency` varchar(3) DEFAULT 'SAR',
	`issue_date` timestamp NOT NULL DEFAULT (now()),
	`due_date` timestamp,
	`payment_status` enum('pending','paid','partial','overdue','cancelled','refunded') NOT NULL DEFAULT 'pending',
	`paid_amount` decimal(10,2) DEFAULT '0.00',
	`paid_at` timestamp,
	`zatca_qr_code` text,
	`zatca_invoice_hash` varchar(64),
	`zatca_submitted_at` timestamp,
	`zatca_status` enum('pending','submitted','accepted','rejected'),
	`line_items` json,
	`notes` text,
	`terms` text,
	`pdf_url` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tax_invoices_id` PRIMARY KEY(`id`),
	CONSTRAINT `tax_invoices_invoice_number_unique` UNIQUE(`invoice_number`)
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
	`cost_economy` decimal(10,2),
	`cost_premium` decimal(10,2),
	`sort_order` int DEFAULT 0,
	`is_required` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `template_tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tenant_features` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tenant_id` int NOT NULL,
	`private_mode` boolean NOT NULL DEFAULT true,
	`marketplace_enabled` boolean NOT NULL DEFAULT false,
	`events_enabled` boolean NOT NULL DEFAULT true,
	`services_enabled` boolean NOT NULL DEFAULT true,
	`products_enabled` boolean NOT NULL DEFAULT false,
	`rentals_enabled` boolean NOT NULL DEFAULT false,
	`venues_enabled` boolean NOT NULL DEFAULT false,
	`team_enabled` boolean NOT NULL DEFAULT false,
	`invoices_enabled` boolean NOT NULL DEFAULT true,
	`reports_advanced` boolean NOT NULL DEFAULT false,
	`api_access` boolean NOT NULL DEFAULT false,
	`custom_branding` boolean NOT NULL DEFAULT false,
	`multi_location` boolean NOT NULL DEFAULT false,
	`max_services` int DEFAULT 10,
	`max_products` int DEFAULT 20,
	`max_employees` int DEFAULT 3,
	`max_bookings_per_month` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tenant_features_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tenant_marketplace_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tenant_id` int NOT NULL,
	`cities_served` json,
	`auto_accept` boolean NOT NULL DEFAULT false,
	`require_deposit` boolean NOT NULL DEFAULT true,
	`deposit_percentage` int DEFAULT 25,
	`cancellation_policy` enum('flexible','moderate','strict','super_strict') DEFAULT 'moderate',
	`working_hours` json,
	`min_booking_hours` int DEFAULT 1,
	`min_booking_days` int DEFAULT 0,
	`max_advance_booking_days` int DEFAULT 90,
	`delivery_fee` decimal(10,2),
	`setup_fee` decimal(10,2),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tenant_marketplace_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `tenant_marketplace_settings_tenant_id_unique` UNIQUE(`tenant_id`)
);
--> statement-breakpoint
CREATE TABLE `tenants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`owner_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`name_en` varchar(255),
	`slug` varchar(100),
	`description` text,
	`short_description` varchar(300),
	`business_type` enum('salon','venue','kosha','catering','photography','rental','store','other') NOT NULL,
	`logo` varchar(500),
	`cover_image` varchar(500),
	`theme_color` varchar(20) DEFAULT '#8B1538',
	`phone` varchar(20),
	`whatsapp` varchar(20),
	`email` varchar(255),
	`website` varchar(255),
	`instagram` varchar(100),
	`twitter` varchar(100),
	`address` text,
	`city` varchar(100),
	`region` varchar(100),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`commercial_register` varchar(50),
	`tax_number` varchar(50),
	`rating` decimal(3,2) DEFAULT '0.00',
	`total_reviews` int DEFAULT 0,
	`total_bookings` int DEFAULT 0,
	`is_verified` boolean DEFAULT false,
	`is_featured` boolean DEFAULT false,
	`is_active` boolean NOT NULL DEFAULT true,
	`plan_id` int,
	`subscription_id` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tenants_id` PRIMARY KEY(`id`),
	CONSTRAINT `tenants_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `userCalendarEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`eventDate` timestamp NOT NULL,
	`endDate` timestamp,
	`eventType` enum('booking','reminder','personal') NOT NULL DEFAULT 'personal',
	`referenceId` int,
	`color` varchar(20) DEFAULT '#8B1538',
	`isAllDay` boolean NOT NULL DEFAULT false,
	`reminderBefore` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userCalendarEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userOnlineStatus` (
	`userId` int NOT NULL,
	`isOnline` boolean NOT NULL DEFAULT false,
	`lastSeenAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userOnlineStatus_userId` PRIMARY KEY(`userId`)
);
--> statement-breakpoint
CREATE TABLE `userRewards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`rewardId` int NOT NULL,
	`code` varchar(50) NOT NULL,
	`status` enum('active','used','expired') NOT NULL DEFAULT 'active',
	`usedAt` timestamp,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userRewards_id` PRIMARY KEY(`id`),
	CONSTRAINT `userRewards_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `user_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`session_id` varchar(64) NOT NULL,
	`device_fingerprint` varchar(64),
	`user_agent` text,
	`ip_address` varchar(45),
	`device_type` varchar(50),
	`is_active` boolean NOT NULL DEFAULT true,
	`last_seen_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp NOT NULL,
	`refresh_token_hash` varchar(64),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`revoked_at` timestamp,
	CONSTRAINT `user_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_sessions_session_id_unique` UNIQUE(`session_id`)
);
--> statement-breakpoint
CREATE TABLE `user_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`plan_id` int NOT NULL,
	`status` enum('active','expired','cancelled','pending','trial','past_due') NOT NULL DEFAULT 'pending',
	`start_date` timestamp NOT NULL,
	`end_date` timestamp NOT NULL,
	`auto_renew` boolean DEFAULT false,
	`billing_cycle` enum('monthly','yearly') NOT NULL DEFAULT 'monthly',
	`last_payment_id` int,
	`next_payment_date` timestamp,
	`cancelled_at` timestamp,
	`cancel_reason` text,
	`stripe_customer_id` varchar(100),
	`stripe_subscription_id` varchar(100),
	`grace_period_end` timestamp,
	`dunning_attempts` int DEFAULT 0,
	`last_dunning_at` timestamp,
	`trial_start` timestamp,
	`trial_end` timestamp,
	`trial_duration_days` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64),
	`name` text,
	`email` varchar(320),
	`phone` varchar(20),
	`avatar` text,
	`password` varchar(255),
	`isPhoneVerified` boolean DEFAULT false,
	`isActive` boolean NOT NULL DEFAULT true,
	`isVerified` boolean NOT NULL DEFAULT false,
	`loginMethod` varchar(64) DEFAULT 'phone',
	`role` enum('user','provider','admin') NOT NULL DEFAULT 'user',
	`referralCode` varchar(20),
	`referredBy` int,
	`custom_max_facilities` int,
	`custom_max_services` int,
	`custom_max_employees` int,
	`admin_notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`),
	CONSTRAINT `users_phone_unique` UNIQUE(`phone`),
	CONSTRAINT `users_referralCode_unique` UNIQUE(`referralCode`)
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
CREATE TABLE `vendor_balances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`available_balance` decimal(12,2) NOT NULL DEFAULT '0.00',
	`pending_balance` decimal(12,2) NOT NULL DEFAULT '0.00',
	`total_earnings` decimal(12,2) NOT NULL DEFAULT '0.00',
	`total_withdrawn` decimal(12,2) NOT NULL DEFAULT '0.00',
	`total_commission` decimal(12,2) NOT NULL DEFAULT '0.00',
	`minimum_withdrawal` decimal(10,2) DEFAULT '100.00',
	`commission_rate` decimal(5,2) DEFAULT '10.00',
	`bank_name` varchar(100),
	`bank_account_name` varchar(255),
	`bank_account_number` varchar(50),
	`bank_iban` varchar(50),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vendor_balances_id` PRIMARY KEY(`id`),
	CONSTRAINT `vendor_balances_vendor_id_unique` UNIQUE(`vendor_id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_bank_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`bank_name` varchar(100) NOT NULL,
	`bank_name_en` varchar(100),
	`bank_code` varchar(10),
	`account_holder_name` varchar(200) NOT NULL,
	`account_number` varchar(30),
	`iban` varchar(34) NOT NULL,
	`is_primary` boolean DEFAULT false,
	`is_verified` boolean DEFAULT false,
	`verified_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_bank_accounts_id` PRIMARY KEY(`id`)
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
CREATE TABLE `vendor_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`document_type` enum('commercial_register','municipal_license','vat_certificate','national_id','freelance_certificate','insurance_certificate','health_certificate','civil_defense_certificate','other') NOT NULL,
	`document_name` varchar(200) NOT NULL,
	`document_number` varchar(50),
	`issue_date` timestamp,
	`expiry_date` timestamp,
	`issuing_authority` varchar(200),
	`file_url` text NOT NULL,
	`file_type` varchar(50),
	`file_size` int,
	`status` enum('pending','approved','rejected','expired') NOT NULL DEFAULT 'pending',
	`rejection_reason` text,
	`reviewed_by` int,
	`reviewed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_integrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`integration_type` enum('accounting_qoyod','accounting_daftra','accounting_wafeq','payment_moyasar','payment_tap','payment_hyperpay','sms_unifonic','whatsapp_business','google_calendar','zapier','other') NOT NULL,
	`integration_name` varchar(100) NOT NULL,
	`credentials` text,
	`settings` json,
	`is_active` boolean NOT NULL DEFAULT true,
	`last_sync_at` timestamp,
	`last_sync_status` enum('success','failed','pending'),
	`last_sync_error` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_integrations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_microsites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`facility_id` int NOT NULL,
	`slug` varchar(50) NOT NULL,
	`display_name` varchar(200),
	`description` text,
	`short_description` varchar(300),
	`logo_url` text,
	`cover_url` text,
	`gallery_urls` json,
	`whatsapp_number` varchar(20),
	`phone_number` varchar(20),
	`email` varchar(320),
	`covered_cities` json,
	`cancellation_policy` text,
	`deposit_percentage` int DEFAULT 50,
	`preparation_time` int DEFAULT 24,
	`reminder_settings` json,
	`auto_accept_bookings` boolean DEFAULT false,
	`max_daily_bookings` int DEFAULT 10,
	`working_hours` json,
	`holidays` json,
	`status` enum('draft','published','paused') NOT NULL DEFAULT 'draft',
	`published_at` timestamp,
	`is_verified` boolean DEFAULT false,
	`verified_at` timestamp,
	`qr_code_url` text,
	`total_views` int DEFAULT 0,
	`total_bookings` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_microsites_id` PRIMARY KEY(`id`),
	CONSTRAINT `vendor_microsites_user_id_unique` UNIQUE(`user_id`),
	CONSTRAINT `vendor_microsites_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `vendor_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`business_name_ar` varchar(200) NOT NULL,
	`business_name_en` varchar(200),
	`business_type` enum('individual','establishment','company','nonprofit') NOT NULL DEFAULT 'individual',
	`commercial_reg_number` varchar(20),
	`commercial_reg_expiry` timestamp,
	`commercial_reg_file` text,
	`municipal_license_number` varchar(50),
	`municipal_license_expiry` timestamp,
	`municipal_license_file` text,
	`business_phone` varchar(20),
	`business_email` varchar(320),
	`business_website` varchar(500),
	`business_address` text,
	`business_city` varchar(100),
	`business_district` varchar(100),
	`business_postal_code` varchar(10),
	`business_country` varchar(50) DEFAULT 'SA',
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`working_hours` json,
	`social_media` json,
	`logo` text,
	`cover_image` text,
	`brand_colors` json,
	`completion_percentage` int DEFAULT 0,
	`is_verified` boolean DEFAULT false,
	`verified_at` timestamp,
	`verified_by` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `vendor_profiles_user_id_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_registrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`business_name` varchar(200) NOT NULL,
	`business_type` enum('halls','catering','photography','decoration','entertainment','other') NOT NULL,
	`city` varchar(100) NOT NULL,
	`owner_name` varchar(200) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`email` varchar(320) NOT NULL,
	`selected_plan` enum('basic','professional','premium') NOT NULL DEFAULT 'basic',
	`status` enum('pending','approved','rejected','converted') NOT NULL DEFAULT 'pending',
	`reviewed_by` int,
	`reviewed_at` timestamp,
	`rejection_reason` text,
	`created_user_id` int,
	`created_facility_id` int,
	`notes` text,
	`admin_notes` text,
	`source` varchar(50) DEFAULT 'landing_page',
	`ip_address` varchar(45),
	`user_agent` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_registrations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vendor_tax_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`is_vat_registered` boolean NOT NULL DEFAULT false,
	`vat_number` varchar(15),
	`vat_certificate_file` text,
	`vat_certificate_expiry` timestamp,
	`vat_rate` decimal(5,2) DEFAULT '15.00',
	`prices_include_vat` boolean DEFAULT true,
	`zatca_integration_enabled` boolean DEFAULT false,
	`zatca_device_id` varchar(100),
	`zatca_security_token` text,
	`zatca_last_sync_at` timestamp,
	`invoice_prefix` varchar(10) DEFAULT 'INV',
	`invoice_next_number` int DEFAULT 1,
	`invoice_notes` text,
	`invoice_terms` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vendor_tax_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `vendor_tax_settings_user_id_unique` UNIQUE(`user_id`)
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
CREATE TABLE `vendor_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`type` enum('booking_earning','commission_deducted','withdrawal','refund','adjustment','bonus') NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`balance_before` decimal(12,2) NOT NULL,
	`balance_after` decimal(12,2) NOT NULL,
	`booking_id` int,
	`withdrawal_id` int,
	`description` text,
	`status` enum('pending','completed','failed','cancelled') NOT NULL DEFAULT 'completed',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vendor_transactions_id` PRIMARY KEY(`id`)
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
--> statement-breakpoint
CREATE TABLE `weekday_pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int,
	`service_id` int,
	`day_of_week` int NOT NULL,
	`price_multiplier` decimal(4,2) DEFAULT '1.00',
	`fixed_price` decimal(10,2),
	`is_active` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `weekday_pricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `withdrawal_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vendor_id` int NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`bank_name` varchar(100) NOT NULL,
	`bank_account_name` varchar(255) NOT NULL,
	`bank_account_number` varchar(50) NOT NULL,
	`bank_iban` varchar(50),
	`status` enum('pending','processing','completed','rejected') NOT NULL DEFAULT 'pending',
	`processed_by` int,
	`processed_at` timestamp,
	`rejection_reason` text,
	`transaction_reference` varchar(100),
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `withdrawal_requests_id` PRIMARY KEY(`id`)
);
