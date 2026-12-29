import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { projectController } from "./projects.controller";

export const projectsRouter = Router();  


projectsRouter.use(authenticate);
projectsRouter.post("/", requireRole("Lecturer", "Admin"), projectController.create);
projectsRouter.get("/", requireRole("Lecturer", "Admin", "Student"), projectController.list);
projectsRouter.put("/:id", requireRole("Lecturer", "Admin"), projectController.update);
projectsRouter.get("/:id", requireRole("Lecturer", "Admin", "Student"), projectController.getProjectById);
projectsRouter.delete("/:id", requireRole("Lecturer", "Admin"), projectController.remove);