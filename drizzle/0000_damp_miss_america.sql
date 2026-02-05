ALTER TABLE `event_share_settings` MODIFY COLUMN `theme_color` varchar(20) DEFAULT 'var(--mahfal-primary)';--> statement-breakpoint
ALTER TABLE `event_websites` MODIFY COLUMN `primary_color` varchar(20) DEFAULT 'var(--souq-primary)';--> statement-breakpoint
ALTER TABLE `event_websites` MODIFY COLUMN `secondary_color` varchar(20) DEFAULT 'var(--nasaq-primary)';--> statement-breakpoint
ALTER TABLE `tenants` MODIFY COLUMN `theme_color` varchar(20) DEFAULT 'var(--mahfal-primary)';--> statement-breakpoint
ALTER TABLE `userCalendarEvents` MODIFY COLUMN `color` varchar(20) DEFAULT 'var(--mahfal-primary)';