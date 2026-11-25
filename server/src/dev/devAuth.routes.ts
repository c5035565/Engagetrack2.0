import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";

const devLoginSchema = z.object({
    userId: z.number().int().positive(),
    role: z.enum(["Lecturer", "Student"])
});

export const devAuthRouter = Router();

devAuthRouter.post("/token", (req, res) => {
    const user = devLoginSchema.parse(req.body);
    const token = jwt.sign({ userId: user.userId, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: "1h" });
    res.json({ token });
});