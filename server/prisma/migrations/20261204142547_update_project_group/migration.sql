-- AlterTable
ALTER TABLE `projectgroup` ADD COLUMN `status` ENUM('Active', 'Removed') NOT NULL DEFAULT 'Active';
