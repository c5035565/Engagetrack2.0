import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { groupController } from "./groups.controller";
import { group } from "node:console";

export const groupsRouter = Router({ mergeParams: true });

groupsRouter.post("/", authenticate, requireRole("Lecturer"), groupController.create);
groupsRouter.get("/", authenticate, requireRole("Lecturer"), groupController.listGroups);