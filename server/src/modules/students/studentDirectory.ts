import { prisma } from "../../lib/prisma";

export interface Student {
    id: number;
    name: string;
    email: string;
}

export const studentDirectory = {
    async list(): Promise<Student[]> {
        const users = await prisma.user.findMany({
            where: { 
                role: "Student", 
                isActive: true 
            },

            orderBy: { fullName: "asc" },

            select: { 
                id: true, 
                fullName: true, 
                email: true },
        });
        return users.map((u) => ({
            id: u.id, 
            name: u.fullName, 
            email: u.email 
        }));
    },

    async findById(id: number): Promise<Student | null> {
        const user = await prisma.user.findFirst({
            where: { 
                id, role: "Student", 
                isActive: true 
            },
            select: { 
                id: true, 
                fullName: true, 
                email: true },
        });
        return user ? { id: user.id, name: user.fullName, email: user.email } : null;
    },
};