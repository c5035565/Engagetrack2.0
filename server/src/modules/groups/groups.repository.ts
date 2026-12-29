import { prisma } from "../../lib/prisma"

export const groupRepository = {
    findByName(projectId: number, name: string) {
        return prisma.projectGroup.findFirst({ where: { projectId, name, status: "Active" }});
    },

    findByProject(projectId: number, studentId?: number) {
        return prisma.projectGroup.findMany({
            where: {
                projectId,
                status: "Active",
                memberships: studentId !== undefined ? { some: { studentId, status: "Active" } } : undefined,
            }, orderBy: { name: "asc" },
        });
    },

    findById(projectId: number, groupId: number) {
        return prisma.projectGroup.findUnique({ where: {id: groupId, projectId} });
    },

    create(data: { projectId: number; name: string; createdById: number }) {
        return prisma.projectGroup.create({ data: { ...data, status: "Active" } });
    },

    remove(groupId: number) {
        return prisma.projectGroup.update({ where: { id: groupId }, data: { status: "Removed" } });
    },

    countActiveMembers(groupId: number) {
        return prisma.groupMembership.count({ where: { groupId, status: "Active" } });
    },
};