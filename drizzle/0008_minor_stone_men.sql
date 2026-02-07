ALTER TABLE `facilities` ADD `documentType` enum('commercial_register','freelance_document');--> statement-breakpoint
ALTER TABLE `facilities` ADD `commercialRegisterExpiryDate` date;--> statement-breakpoint
ALTER TABLE `facilities` ADD `freelanceDocumentNumber` varchar(50);--> statement-breakpoint
ALTER TABLE `facilities` ADD `freelanceDocumentExpiryDate` date;--> statement-breakpoint
ALTER TABLE `facilities` ADD `isTemporarilyClosed` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `facilities` ADD `closureReason` text;