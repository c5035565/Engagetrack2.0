import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma"; 


const devLoginSchema = z.object({
    role: z.enum(["Lecturer", "Student", "Admin"]),
});

export const devAuthRouter = Router(); 



devAuthRouter.post("/token", async (req, res, next) => {
    try {
        const { role } = devLoginSchema.parse(req.body);

        const user = await prisma.user.findFirst({
            where: { role },
        });

        if (!user) {
            return res.status(404).json({ error: `No dev user found for role: ${role}` });
        }

        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET as string,
            { expiresIn: "1h" }
        );

        res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
    } catch (err) {
        next(err);
    }
});