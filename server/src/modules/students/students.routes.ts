import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { studentDirectory } from "../../stubs/studentDirectory";

export const studentsRouter = Router();

studentsRouter.get("/", authenticate, requireRole("Lecturer"), async (req, res) => {
    res.json(await studentDirectory.list());
});