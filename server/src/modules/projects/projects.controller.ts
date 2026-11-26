import type { Request, Response } from "express";
import { createProjectSchema, projectListSchema } from "./projects.schema";
import { projectService } from "./projects.service";

export const projectController = {
    async create(req: Request, res: Response) {
        const input = createProjectSchema.parse(req.body);
        const project = await projectService.create(input, req.user!.userId);
        res.status(201).json(project);
    },

    async list(req: Request, res: Response) {
        const { search, period } = projectListSchema.parse(req.query);
        const projects = await projectService.list(search, period);
        res.json(projects);
    },
};