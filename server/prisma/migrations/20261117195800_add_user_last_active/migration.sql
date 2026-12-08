ALTER TABLE `User`
ADD COLUMN `lastActiveAt` DATETIME(3) NULL;

UPDATE `User`
SET `lastActiveAt` = `lastLoginAt`
WHERE `lastLoginAt` IS NOT NULL;
