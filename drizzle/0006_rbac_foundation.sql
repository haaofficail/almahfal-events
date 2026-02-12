-- RBAC foundation tables (permissions/roles/templates)

CREATE TABLE IF NOT EXISTS `rbac_roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `description` text,
  `isSystem` boolean NOT NULL DEFAULT false,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rbac_roles_name_unique` (`name`)
);

CREATE TABLE IF NOT EXISTS `rbac_role_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `permission_key` varchar(128) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `rbac_role_permissions_role_id_idx` (`role_id`),
  UNIQUE KEY `rbac_role_permissions_role_permission_unique` (`role_id`,`permission_key`)
);

CREATE TABLE IF NOT EXISTS `rbac_user_roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `role_id` int NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `rbac_user_roles_user_id_idx` (`user_id`),
  KEY `rbac_user_roles_role_id_idx` (`role_id`),
  UNIQUE KEY `rbac_user_roles_user_role_unique` (`user_id`,`role_id`)
);

CREATE TABLE IF NOT EXISTS `rbac_user_permission_overrides` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `permission_key` varchar(128) NOT NULL,
  `effect` enum('grant','deny') NOT NULL,
  `reason` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `rbac_user_permission_overrides_user_id_idx` (`user_id`),
  UNIQUE KEY `rbac_user_permission_overrides_user_permission_unique` (`user_id`,`permission_key`)
);

CREATE TABLE IF NOT EXISTS `rbac_permission_templates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `description` text,
  `portal` enum('mahfal','souq','vendor','core','all') NOT NULL DEFAULT 'all',
  `isSystem` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rbac_permission_templates_name_unique` (`name`)
);

CREATE TABLE IF NOT EXISTS `rbac_template_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `template_id` int NOT NULL,
  `permission_key` varchar(128) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `rbac_template_permissions_template_id_idx` (`template_id`),
  UNIQUE KEY `rbac_template_permissions_template_permission_unique` (`template_id`,`permission_key`)
);