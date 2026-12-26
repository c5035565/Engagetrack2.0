import { prisma } from "../../src/lib/prisma";

export async function createTestUsers() {
    const updatedAt = new Date();
    await prisma.user.createMany({
        data: [
            { id: 1, email: "lecturer@example.test", fullName: "Dr Demo Lecturer", role: "Lecturer", passwordHash: "xx", updatedAt },
            { id: 101, email: "Joes.brown@example.test", fullName: "Joes Brown", role: "Student", passwordHash: "xx", updatedAt },
            { id: 102, email: "james.carter@example.test", fullName: "James Carter", role: "Student", passwordHash: "xx", updatedAt },
            { id: 103, email: "alice.taylor@example.test", fullName: "Alice Taylor", role: "Student", passwordHash: "xx", updatedAt },
            { id: 104, email: "leo.wilson@example.test", fullName: "Leo Wilson", role: "Student", passwordHash: "xx", updatedAt },
            { id: 105, email: "hannah.jones@example.test", fullName: "Hannah Jones", role: "Student", passwordHash: "xx", updatedAt },
        ],
    });
}