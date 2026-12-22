import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/auth";
import { membershipController } from "./memberships.controller";

export const membersRouter = Router({ mergeParams: true });

membersRouter.get("/", authenticate, requireRole("Lecturer"), membershipController.list);
membersRouter.post("/", authenticate, requireRole("Lecturer"), membershipController.add);
membersRouter.delete("/:studentId", authenticate, requireRole("Lecturer"), membershipController.remove);