import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { membershipController } from "./memberships.controller";

export const membersRouter = Router({ mergeParams: true });

membersRouter.get("/", authenticate, requireRole("Lecturer", "Admin", "Student"), membershipController.list);
membersRouter.post("/", authenticate, requireRole("Lecturer", "Admin"), membershipController.add);
membersRouter.delete("/:studentId", authenticate, requireRole("Lecturer", "Admin"), membershipController.remove);