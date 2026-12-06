import { AppError } from "../../lib/errors";
import { projectRepository } from "../projects/projects.repository";
import { groupRepository } from "./groups.repository";
import { CreateGroupInput } from "./groups.schema";

async function getActiveProject(projectId: number) {
    const project = await projectRepository.findById(projectId);
    if (!project || project.status === "Removed") {
        throw new AppError(404, "NOT_FOUND", "Project not found");
    }
    return project;
}

export const groupService = {
    async loadGroupsInProject(projectId: number) {
        await getActiveProject(projectId);
        return groupRepository.findByProject(projectId);
    },

    async create(projectId: number, input: CreateGroupInput, lecturerId: number) {
        await getActiveProject(projectId);

        const existingGroup = await groupRepository.findByName(projectId, input.name);
        if (existingGroup) {
            throw new AppError(409, "DUPLICATE_GROUP", "A group with this name already exists in this project");
        }

        return groupRepository.create({ projectId, name: input.name, createdById: lecturerId });
    },

    async remove(projectId: number, groupId: number) {
        await getActiveProject(projectId);
        const group = await groupRepository.findById(projectId, groupId);

        if (!group || group.status === "Removed" || group.projectId !== projectId) {
            throw new AppError(404, "NOT_FOUND", "Group not found");
        }

        await groupRepository.remove(groupId);
    }
};