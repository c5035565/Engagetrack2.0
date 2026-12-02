import { prisma } from "../../src/lib/prisma";

export async function resetDb() {
    await prisma.projectGroup.deleteMany();
    await prisma.project.deleteMany();
}