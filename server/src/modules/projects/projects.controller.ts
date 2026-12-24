import type { Request, Response } from "express";
import { createProjectSchema, editProjectSchema, projectListSchema } from "./projects.schema";
import { projectService } from "./projects.service";
import { AppError } from "../../lib/errors";

export const projectController = {
    async create(req: Request, res: Response) {
        const input = createProjectSchema.parse(req.body);
        const project = await projectService.create(input, req.user!.userId);
        res.status(201).json(project);
    },

    async list(req: Request, res: Response) {
        const { search, period } = projectListSchema.parse(req.query);
        const projects = await projectService.list(search, period, req.user!);
        res.json(projects);
    },

    async update(req: Request, res: Response) {
        const input = editProjectSchema.parse(req.body);
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "VALIDATION_FAILED", "Project id must be a positive whole number");
        }

        const project = await projectService.update(input, id);
        res.json(project);
    },

    async getProjectById(req: Request, res: Response) {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "VALIDATION_FAILED", "Project id must be a positive whole number");
        }

        const project = await projectService.getForUser(id, req.user!);
        res.json(project);
    },

    async remove(req: Request, res: Response) {
        const projectId = Number(req.params.id);

        if (!Number.isInteger(projectId) || projectId <= 0 ) {
            throw new AppError(400, "VALIDATION_FAILED", "Project id must be a positive whole number");
        }

        await projectService.remove(projectId);
        res.status(204).end();
    }
};