import "dotenv/config";
import crypto from "node:crypto";
import { prisma } from "../src/lib/prisma";

// Same format as the auth slice's hashPassword so seed users can log in for real once /login route exists
function hashPassword(password: string) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${derived}`;
}

const DEMO_PASSWORD = "Password123!";

const demoUsers = [
    { email: "lecturer@example.test", fullName: "Dr Demo Lecturer", role: "Lecturer" as const },
    { email: "Joes.brown@example.test", fullName: "Joes Brown", role: "Student" as const },
    { email: "james.carter@example.test", fullName: "James Carter", role: "Student" as const },
    { email: "alice.taylor@example.test", fullName: "Alice Taylor", role: "Student" as const },
    { email: "leo.wilson@example.test", fullName: "Leo Wilson", role: "Student" as const },
    { email: "hannah.jones@example.test", fullName: "Hannah Jones", role: "Student" as const }, 
    { email: "admin@example.test", fullName: "Demo Admin", role: "Admin" as const },
];

async function main() {
    for (const u of demoUsers) {
        await prisma.user.upsert({
            where: { email: u.email },
            update: {},
            create: { ...u, passwordHash: hashPassword(DEMO_PASSWORD), updatedAt: new Date() },
        });
    }
}

main().finally(() => prisma.$disconnect());