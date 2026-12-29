import { Router, type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AppError } from "../lib/errors";
import type { Role } from "../middleware/auth";
import { prisma } from "../lib/prisma";

// DEMO LOGIN: a stand-in for real login (S1)
// off unless DEMO_LOGIN=true

interface DemoUser {
    id: number;
    name: string;
    role: Role;
}

async function getDemoUsers(): Promise<DemoUser[]> {
    const users = await prisma.user.findMany({
        where: { isActive: true, role: { in: ["Lecturer", "Student"] } },
        orderBy: { fullName: "asc" },
        select: { id: true, fullName: true, role: true },
    });
    return users.map((u) => ({ id: u.id, name: u.fullName, role: u.role }));
}

const demoLoginSchema = z.object({
    userId: z.number("Choose a user").int().positive("Choose a user"),
});

export const demoAuthRouter = Router();
demoAuthRouter.use((req: Request, res: Response, next: NextFunction) => {
    if (process.env.DEMO_LOGIN !== "true") {
        throw new AppError(404, "NOT_FOUND", "Not found");
    }
    next();
});

demoAuthRouter.get("/users", async (req, res) => {
    res.json(await getDemoUsers());
});

demoAuthRouter.post("/login", async (req, res) => {
    const { userId } = demoLoginSchema.parse(req.body);
    const users = await getDemoUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) {
        throw new AppError(404, "DEMO_USER_NOT_FOUND", "No demo user with that id");
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: "1h" });
    res.json({ token, user });
});