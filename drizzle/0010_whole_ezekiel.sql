CREATE TABLE `bouquet_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`name` varchar(150) NOT NULL,
	`description` text,
	`image` text,
	`bouquet_size` enum('small','medium','large','xlarge') NOT NULL DEFAULT 'medium',
	`mood` varchar(100),
	`occasion` varchar(100),
	`recipe` json,
	`base_price` decimal(10,2) NOT NULL,
	`cost_price` decimal(10,2),
	`is_active` boolean NOT NULL DEFAULT true,
	`show_in_services` boolean NOT NULL DEFAULT true,
	`allow_customization` boolean DEFAULT false,
	`allow_vase` boolean DEFAULT true,
	`suitable_for_rush` boolean DEFAULT false,
	`is_daily_offer` boolean DEFAULT false,
	`bouquet_status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`total_sold` int NOT NULL DEFAULT 0,
	`display_order` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bouquet_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`inventory_id` int NOT NULL,
	`alert_type` enum('warning_24h','critical_48h','expired') NOT NULL,
	`alert_message` text,
	`action_taken` enum('none','daily_offer','discount','hidden') DEFAULT 'none',
	`is_read` boolean NOT NULL DEFAULT false,
	`is_dismissed` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `flower_alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_business_hours` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`day_of_week` int NOT NULL,
	`is_open` boolean NOT NULL DEFAULT true,
	`open_time` varchar(5),
	`close_time` varchar(5),
	`accept_future_orders` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `flower_business_hours_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_delivery_zones` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`zone_name` varchar(100) NOT NULL,
	`zone_type` enum('near','medium','far') NOT NULL DEFAULT 'near',
	`zone_price` decimal(10,2) NOT NULL,
	`estimated_minutes` int DEFAULT 30,
	`zone_allow_vase` boolean DEFAULT true,
	`zone_allow_custom` boolean DEFAULT true,
	`zone_max_weight` decimal(5,2),
	`zone_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `flower_delivery_zones_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_gift_addons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`gift_name` varchar(150) NOT NULL,
	`gift_description` text,
	`gift_image` text,
	`gift_price` decimal(10,2) NOT NULL,
	`gift_quantity` int,
	`gift_available_today` boolean NOT NULL DEFAULT true,
	`gift_active` boolean NOT NULL DEFAULT true,
	`hide_when_out_of_stock` boolean DEFAULT true,
	`gift_status` enum('draft','published','archived') NOT NULL DEFAULT 'published',
	`gift_total_sold` int NOT NULL DEFAULT 0,
	`gift_display_order` int DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `flower_gift_addons_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_gift_cards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`card_type` enum('general','custom_image','text_only') NOT NULL DEFAULT 'general',
	`card_template_name` varchar(100),
	`card_default_message` text,
	`card_bg_image` text,
	`allow_custom_image` boolean DEFAULT false,
	`allow_custom_message` boolean DEFAULT true,
	`is_print_ready` boolean DEFAULT false,
	`card_active` boolean NOT NULL DEFAULT true,
	`card_status` enum('draft','published','archived') NOT NULL DEFAULT 'published',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `flower_gift_cards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_inventory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`name_en` varchar(100),
	`source` varchar(100) NOT NULL,
	`color` varchar(50),
	`quantity` int NOT NULL DEFAULT 0,
	`unit_cost` decimal(10,2) NOT NULL,
	`unit_price` decimal(10,2),
	`received_at` bigint NOT NULL,
	`shelf_life_hours` int DEFAULT 72,
	`flower_inv_status` enum('active','low_stock','expired','archived') NOT NULL DEFAULT 'active',
	`show_to_customer` boolean DEFAULT false,
	`image` text,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `flower_inventory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`customer_id` int NOT NULL,
	`order_type` enum('bouquet','custom','daily_offer','seasonal') NOT NULL DEFAULT 'bouquet',
	`bouquet_template_id` int,
	`vase_template_id` int,
	`seasonal_package_id` int,
	`gift_card_id` int,
	`selected_addons` json,
	`custom_bouquet_data` json,
	`gift_message` text,
	`gift_card_image` text,
	`delivery_zone_id` int,
	`delivery_address` text,
	`delivery_phone` varchar(20),
	`delivery_notes` text,
	`preferred_delivery_time` bigint,
	`bouquet_price` decimal(10,2) DEFAULT '0',
	`vase_price` decimal(10,2) DEFAULT '0',
	`addons_price` decimal(10,2) DEFAULT '0',
	`delivery_price` decimal(10,2) DEFAULT '0',
	`flower_discount` decimal(10,2) DEFAULT '0',
	`flower_total` decimal(10,2) NOT NULL,
	`flower_order_status` enum('pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled') NOT NULL DEFAULT 'pending',
	`flower_payment_status` enum('pending','paid','refunded') NOT NULL DEFAULT 'pending',
	`order_snapshot` json,
	`cancelled_at` timestamp,
	`cancel_reason` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `flower_orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flower_shop_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`rush_mode` boolean NOT NULL DEFAULT false,
	`rush_hide_gifts` boolean DEFAULT true,
	`rush_hide_custom` boolean DEFAULT true,
	`rush_only_quick` boolean DEFAULT true,
	`daily_offer_enabled` boolean DEFAULT false,
	`daily_offer_auto` boolean DEFAULT false,
	`daily_offer_max_qty` int DEFAULT 10,
	`daily_offer_discount` int DEFAULT 20,
	`show_flower_details` boolean DEFAULT false,
	`allow_custom_bouquet` boolean DEFAULT true,
	`max_custom_options` int DEFAULT 3,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `flower_shop_rules_id` PRIMARY KEY(`id`),
	CONSTRAINT `flower_shop_rules_facility_id_unique` UNIQUE(`facility_id`)
);
--> statement-breakpoint
CREATE TABLE `seasonal_packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`season_name` varchar(150) NOT NULL,
	`season_description` text,
	`season_image` text,
	`season_components` json,
	`season_price` decimal(10,2) NOT NULL,
	`season_start` bigint,
	`season_end` bigint,
	`season_active` boolean NOT NULL DEFAULT false,
	`season_status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`season_total_sold` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `seasonal_packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vase_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`facility_id` int NOT NULL,
	`vase_capacity` enum('small','medium','large') NOT NULL DEFAULT 'medium',
	`vase_source` enum('shop','supplier') NOT NULL DEFAULT 'shop',
	`vase_price` decimal(10,2) NOT NULL,
	`vase_quantity` int NOT NULL DEFAULT 0,
	`is_available_today` boolean NOT NULL DEFAULT true,
	`is_active` boolean NOT NULL DEFAULT true,
	`vase_status` enum('draft','published','archived') NOT NULL DEFAULT 'published',
	`vase_total_sold` int NOT NULL DEFAULT 0,
	`substitute_policy` enum('refund','upgrade','none') DEFAULT 'upgrade',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vase_templates_id` PRIMARY KEY(`id`)
);
