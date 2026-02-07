ALTER TABLE `services` ADD `allowDailyBooking` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `services` ADD `allowHourlyBooking` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `services` ADD `allowMultipleDays` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `services` ADD `minHours` int DEFAULT 2;--> statement-breakpoint
ALTER TABLE `services` ADD `bookingExamples` text;