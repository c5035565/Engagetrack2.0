import type { Request, Response } from "express";
import { createGroupSchema, projectIdParamSchema } from "./groups.schema"
import { groupService } from "./groups.service";
import { AppError } from "../../lib/errors";

export const groupController = {
    async listGroups(req: Request, res: Response) {
        const { projectId } = projectIdParamSchema.parse(req.params);
        const groups = await groupService.loadGroupsInProject(projectId);

        res.json(groups);
    },

    async create(req: Request, res: Response) {
        const { projectId } = projectIdParamSchema.parse(req.params);
        const input = createGroupSchema.parse(req.body);
        const group = await groupService.create(projectId, input, req.user!.userId);
        res.status(201).json(group);
    },

    async remove(req: Request, res: Response) {
        const projectId = Number(req.params.projectId);
        const groupId = Number(req.params.groupId);

        if (!Number.isInteger(projectId) || projectId <= 0 ) {
            throw new AppError(400, "VALIDATION_FAILED", "Project id must be a positive whole number");
        }

        if (!Number.isInteger(groupId) || groupId <= 0 ) {
            throw new AppError(400, "VALIDATION_FAILED", "Group id must be a positive whole number");
        }

        await groupService.remove(projectId, groupId);
        res.status(204).end();
    }
}