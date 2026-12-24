import { AppError } from "../../lib/errors";
import { groupRepository } from "./groups.repository";
import { projectService } from "../projects/projects.service";
import type { AuthUser } from "../../middleware/auth";
import type { CreateGroupInput } from "./groups.schema";

export const groupService = {
    async loadGroupsInProject(projectId: number, user: AuthUser) {
        await projectService.getForUser(projectId, user);

        const studentId = user.role === "Student" ? user.userId : undefined;
        return groupRepository.findByProject(projectId, studentId);
    },

    async create(projectId: number, input: CreateGroupInput, lecturerId: number) {
        await projectService.getProjectById(projectId); // 404 if missing or removed

        const existingGroup = await groupRepository.findByName(projectId, input.name);
        if (existingGroup) {
            throw new AppError(409, "DUPLICATE_GROUP", "A group with this name already exists in this project");
        }

        return groupRepository.create({ projectId, name: input.name, createdById: lecturerId });
    },

    async getActiveGroup(projectId: number, groupId: number) {
        await projectService.getProjectById(projectId);
        const group = await groupRepository.findById(projectId, groupId);
        if (!group || group.status === "Removed" || group.projectId !== projectId) {
            throw new AppError(404, "NOT_FOUND", "Group not found");
        }
        return group;
    },

    async remove(projectId: number, groupId: number) {
        await groupService.getActiveGroup(projectId, groupId);
        const memberCount = await groupRepository.countActiveMembers(groupId);
        if (memberCount > 0) {
            throw new AppError(409, "GROUP_HAS_MEMBERS", `This group still has ${memberCount} member(s). Remove them first.`);
        }
        await groupRepository.remove(groupId);
    },
};