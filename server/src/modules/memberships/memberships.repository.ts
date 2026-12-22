import { prisma } from "../../lib/prisma";

export const membershipRepository = {
    // Is this student in any active group of this project?
    findActiveInProject(projectId: number, studentId: number) {
        return prisma.groupMembership.findFirst({
            where: { studentId, status: "Active", group: { projectId, status: "Active" } },
        });
    },

    findActiveInGroup(groupId: number, studentId: number) {
        return prisma.groupMembership.findFirst({ where: { groupId, studentId, status: "Active" } });
    },

    listActiveInGroup(groupId: number) {
        return prisma.groupMembership.findMany({ where: { groupId, status: "Active" }, orderBy: { addedAt: "asc" } });
    },

    create(data: { groupId: number; studentId: number; addedById: number }) {
        return prisma.groupMembership.create({ data });
    },

    // mark removed, not delete permanently
    markRemoved(id: number, removedById: number) {
        return prisma.groupMembership.update({
            where: { id },
            data: { status: "Removed", removedById, removedAt: new Date() },
        });
    },
};