import { prisma } from "../../lib/prisma"

export const groupRepository = {
    findByName(projectId: number, name: string) {
        return prisma.projectGroup.findFirst({ where: { projectId, name }});
    },

    findByProject(projectId: number) {
        return prisma.projectGroup.findMany({ where: {projectId }, orderBy: { name: "asc" }});
    },

    findById(projectId: number, groupId: number) {
        return prisma.projectGroup.findUnique({ where: {id: groupId, projectId} });
    },

    create(data: { projectId: number; name: string; createdById: number }) {
        return prisma.projectGroup.create({ data });
    },
};