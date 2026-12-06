import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { groupController } from "./groups.controller";

export const groupsRouter = Router({ mergeParams: true });

groupsRouter.post("/", authenticate, requireRole("Lecturer"), groupController.create);
groupsRouter.get("/", authenticate, requireRole("Lecturer"), groupController.listGroups);
groupsRouter.delete("/:groupId", authenticate, requireRole("Lecturer"), groupController.remove);