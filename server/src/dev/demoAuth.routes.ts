import { Router, type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AppError } from "../lib/errors";
import { studentDirectory } from "../stubs/studentDirectory";
import type { Role } from "../middleware/auth";

// DEMO LOGIN: a stand-in for real login (S1)
// Off unless DEMO_LOGIN=true
// only demo users can log in

interface DemoUser {
    id: number;
    name: string;
    role: Role;
}

const demoLecturers: DemoUser[] = [{ id: 1, name: "Smith", role: "Lecturer" }];

async function getDemoUsers(): Promise<DemoUser[]> {
    const students = await studentDirectory.list();
    const studentUsers = students.map((s): DemoUser => ({ id: s.id, name: s.name, role: "Student" }));
    return [...demoLecturers, ...studentUsers]; //joins 2 list
}

const demoLoginSchema = z.object({
    userId: z.number("Choose a demo user").int().positive("Choose a demo user"),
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