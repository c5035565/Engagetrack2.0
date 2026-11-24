import { prisma } from "../../lib/prisma";

export const projectRepository = {
    findActiveByName(name: string) {
        return prisma.project.findFirst({ where: { name, status: "Active" } });
    },
    create(data: { name: string; description?: string; createdById: number }) {
        return prisma.project.create({ data });
    },
};