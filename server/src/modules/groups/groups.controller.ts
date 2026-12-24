import type { Request, Response } from "express";
import { createGroupSchema, groupParamsSchema, projectIdParamSchema } from "./groups.schema"
import { groupService } from "./groups.service";

export const groupController = {
    async listGroups(req: Request, res: Response) {
        const { projectId } = projectIdParamSchema.parse(req.params);
        const groups = await groupService.loadGroupsInProject(projectId, req.user!);

        res.json(groups);
    },

    async create(req: Request, res: Response) {
        const { projectId } = projectIdParamSchema.parse(req.params);
        const input = createGroupSchema.parse(req.body);
        const group = await groupService.create(projectId, input, req.user!.userId);
        res.status(201).json(group);
    },

    async remove(req: Request, res: Response) {
        const { projectId, groupId } = groupParamsSchema.parse(req.params);
        await groupService.remove(projectId, groupId);
        res.status(204).end(); 
    },
}