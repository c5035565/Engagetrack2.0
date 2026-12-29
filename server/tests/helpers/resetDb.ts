import { prisma } from "../../src/lib/prisma";

export async function resetDb() {
    await prisma.groupMembership.deleteMany();
    await prisma.projectGroup.deleteMany();
    await prisma.project.deleteMany();
    await prisma.passwordresettoken.deleteMany();
    await prisma.user.deleteMany();
}