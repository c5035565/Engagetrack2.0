import { prisma } from "../../lib/prisma";
import type { Prisma } from "../../../generated/prisma/client";
import type { Period } from "./projects.schema";

function todayUtc() {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export const projectRepository = {
    findActiveProjectByName(name: string, excludeId?: number) {
        return prisma.project.findFirst({ where: { name, status: "Active", id: excludeId ? { not: excludeId } : undefined } });
    },

    create(data: { name: string; description?: string; startDate: Date; deadline: Date; createdById: number }) {
        return prisma.project.create({ data });
    },
    
    findActiveProjects(search: string | undefined, period: Period, studentId?: number) {
        const where: Prisma.ProjectWhereInput = { status: "Active" };

        if (search) where.name = { contains: search };
        if (period === "current") where.deadline = { gte: todayUtc() }; // deadline today or later
        if (period === "past") where.deadline = { lt: todayUtc() };    // deadline before today

        if (studentId !== undefined) {
            where.groups = {
                some: { status: "Active", memberships: { some: { studentId, status: "Active" } } },
            };
        }
        return prisma.project.findMany({ where, orderBy: { name: "asc" } });
    },

    async isStudentInProject(projectId: number, studentId: number) {
        const count = await prisma.groupMembership.count({
            where: { studentId, status: "Active", group: { projectId, status: "Active" } },
        });
        return count > 0;
    },

    findById(id: number) {
        return prisma.project.findUnique({ where: {id}});
    },

    update(id: number, data: {name: string, description?: string, startDate: Date, deadline: Date}) {
        return prisma.project.update({
            where: {id},
            data: { ...data, description: data.description ?? null},
        });
    },

    remove(id: number) {
        return prisma.project.update({ where: { id }, data: { status: "Removed" } });
    },

    checkTotalActiveGroups(projectId: number) {
        return prisma.projectGroup.count({ where: { projectId, status: "Active" } }); 
    }
};