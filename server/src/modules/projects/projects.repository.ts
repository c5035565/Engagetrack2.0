import { prisma } from "../../lib/prisma";

export const projectRepository = {
    findActiveProjectByName(name: string) {
        return prisma.project.findFirst({ where: { name, status: "Active" } });
    },

    create(data: { name: string; description?: string; createdById: number }) {
        return prisma.project.create({ data });
    },
    
    findActiveProjects(search?: string) {
        return prisma.project.findMany({
            where: {
                status: "Active",
                name: search ? { contains: search } : undefined,
            },
            orderBy: { name: "asc" }
        });
    },
};