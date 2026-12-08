import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { projectController } from "./projects.controller";

export const projectsRouter = Router();

projectsRouter.post("/", authenticate, requireRole("Lecturer"), projectController.create);
projectsRouter.get("/", authenticate, requireRole("Lecturer"), projectController.list);
projectsRouter.put("/:id", authenticate, requireRole("Lecturer"), projectController.update);
projectsRouter.get("/:id", authenticate, requireRole("Lecturer"), projectController.getProjectById);
projectsRouter.delete("/:id", authenticate, requireRole("Lecturer"), projectController.remove);