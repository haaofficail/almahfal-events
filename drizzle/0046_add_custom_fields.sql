-- Add new columns to serviceAddons table
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `categoryId` int;
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `facilityId` int;
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `image` varchar(500);
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `addonPricingType` enum('flat','per_unit','per_day') NOT NULL DEFAULT 'flat';
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `minQty` int NOT NULL DEFAULT 0;
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `maxQty` int NOT NULL DEFAULT 100;
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `defaultQty` int NOT NULL DEFAULT 0;
ALTER TABLE `serviceAddons` ADD COLUMN IF NOT EXISTS `isRequired` boolean NOT NULL DEFAULT false;

-- Modify serviceId to be nullable
ALTER TABLE `serviceAddons` MODIFY COLUMN `serviceId` int NULL;

-- Add new columns to bookingAddons table
ALTER TABLE `bookingAddons` ADD COLUMN IF NOT EXISTS `unitPrice` decimal(10,2) NOT NULL DEFAULT 0;
ALTER TABLE `bookingAddons` ADD COLUMN IF NOT EXISTS `totalPrice` decimal(10,2) NOT NULL DEFAULT 0;
ALTER TABLE `bookingAddons` ADD COLUMN IF NOT EXISTS `notes` text;

-- Create custom_fields table
CREATE TABLE IF NOT EXISTS `custom_fields` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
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
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create custom_field_answers table
CREATE TABLE IF NOT EXISTS `custom_field_answers` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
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
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
