-- DropForeignKey
ALTER TABLE `projectgroup` DROP FOREIGN KEY `ProjectGroup_projectId_fkey`;

-- DropIndex
DROP INDEX `ProjectGroup_projectId_name_key` ON `projectgroup`;

-- AddForeignKey
ALTER TABLE `ProjectGroup` ADD CONSTRAINT `ProjectGroup_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
