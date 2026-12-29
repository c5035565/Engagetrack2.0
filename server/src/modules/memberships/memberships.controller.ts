import type { Request, Response } from "express";
import { groupParamsSchema } from "../groups/groups.schema";
import { addMemberSchema, memberParamsSchema } from "./memberships.schema";
import { membershipService } from "./memberships.service";

export const membershipController = {
    async list(req: Request, res: Response) {
        const { projectId, groupId } = groupParamsSchema.parse(req.params);
        res.json(await membershipService.listMembers(projectId, groupId, req.user!));
    },

    async add(req: Request, res: Response) {
        const { projectId, groupId } = groupParamsSchema.parse(req.params);
        const { studentId } = addMemberSchema.parse(req.body);
        const membership = await membershipService.add(projectId, groupId, studentId, req.user!.userId);
        res.status(201).json(membership);
    },

    async remove(req: Request, res: Response) {
        const { projectId, groupId, studentId } = memberParamsSchema.parse(req.params);
        await membershipService.remove(projectId, groupId, studentId, req.user!.userId);
        res.status(204).end();
    },
};