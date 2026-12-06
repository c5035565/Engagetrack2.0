import { AppError } from "../../lib/errors";
import { projectRepository } from "./projects.repository";
import type { CreateProjectInput, EditProjectInput, Period } from "./projects.schema";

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

    async update(input: EditProjectInput, id: number) {
        const project = await projectRepository.findById(id);

        if (!project || project.status === "Removed") {
            throw new AppError(404, "NOT_FOUND", "Project not found");
        }
        const duplicate = await projectRepository.findActiveProjectByName(input.name, id);
        if (duplicate) {
            throw new AppError(409, "DUPLICATE_PROJECT", "A project with this name already exists");
        }

        return projectRepository.update(id, input);
    },

    async getProjectById(id: number) {
        const project = await projectRepository.findById(id);
        if (!project || project.status === "Removed") {
            throw new AppError(404, "NOT_FOUND", "Project not found");
        }
        return project;
    },

    async remove(projectId: number) {
        const project = await projectRepository.findById(projectId);
        if (!project || project.status === "Removed") {
            throw new AppError(404, "NOT_FOUND", "Project not found");
        }

        const groupCount = await projectRepository.checkTotalActiveGroups(projectId);
        if (groupCount > 0) {
            throw new AppError(409, "PROJECT_HAS_GROUPS", `This project has group(s). Please remove them first.`);
        }

        await projectRepository.remove(projectId);
    }
};