import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { groupController } from "./groups.controller";

export const groupsRouter = Router({ mergeParams: true });

groupsRouter.post("/", requireRole("Lecturer", "Admin"), groupController.create);
groupsRouter.get("/", requireRole("Lecturer", "Admin", "Student"), groupController.listGroups);
groupsRouter.delete("/:groupId", requireRole("Lecturer", "Admin"), groupController.remove);