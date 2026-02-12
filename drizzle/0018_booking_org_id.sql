-- Pass E (Booking Isolation): add orgId to bookings and backfill from services.orgId
-- MySQL / PlanetScale compatible

ALTER TABLE `bookings` ADD COLUMN `orgId` INT NULL;

-- Backfill orgId from service ownership (services.orgId)
UPDATE `bookings` b
JOIN `services` s ON s.`id` = b.`serviceId`
SET b.`orgId` = s.`orgId`
WHERE b.`orgId` IS NULL;

CREATE INDEX `idx_bookings_orgId` ON `bookings` (`orgId`);
CREATE INDEX `idx_bookings_orgId_status` ON `bookings` (`orgId`, `status`);
