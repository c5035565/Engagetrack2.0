import { AppError } from "../../lib/errors";
import { projectRepository } from "./projects.repository";
import type { CreateProjectInput, Period } from "./projects.schema";

export const projectService = {
    async create(input: CreateProjectInput, lecturerId: number) {
        const existing = await projectRepository.findActiveProjectByName(input.name);
        if (existing) {
            throw new AppError(409, "DUPLICATE_PROJECT", "A project with this name already exists");
        }
        return projectRepository.create({ ...input, createdById: lecturerId });
    },

    list(search: string | undefined, period: Period) {
        return projectRepository.findActiveProjects(search, period);
        },
};