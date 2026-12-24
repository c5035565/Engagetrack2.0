import { AppError } from "../../lib/errors";
import { groupService } from "../groups/groups.service";
import { studentDirectory } from "../../stubs/studentDirectory";
import { membershipRepository } from "./memberships.repository";
import type { AuthUser } from "../../middleware/auth";

export const membershipService = {
    async add(projectId: number, groupId: number, studentId: number, lecturerId: number) {
        await groupService.getActiveGroup(projectId, groupId);

        const student = await studentDirectory.findById(studentId);
        if (!student) {
            throw new AppError(404, "STUDENT_NOT_FOUND", "Student not found");
        }

        // one active group per project
        const existing = await membershipRepository.findActiveInProject(projectId, studentId);
        if (existing) {
            const message = existing.groupId === groupId
                ? "This student is already in this group"
                : "This student is already in another group in this project";
            throw new AppError(409, "ALREADY_GROUPED", message);
        }

        const membership = await membershipRepository.create({ groupId, studentId, addedById: lecturerId });
        return { ...membership, studentName: student.name };
    },

    async remove(projectId: number, groupId: number, studentId: number, lecturerId: number) {
        await groupService.getActiveGroup(projectId, groupId);
        const membership = await membershipRepository.findActiveInGroup(groupId, studentId);
        if (!membership) {
            throw new AppError(404, "NOT_FOUND", "This student is not in this group");
        }
        await membershipRepository.markRemoved(membership.id, lecturerId);
    },

    async listMembers(projectId: number, groupId: number, user: AuthUser) {
        await groupService.getActiveGroup(projectId, groupId);

        // Students only see their project gp
        if (user.role === "Student") {
            const mine = await membershipRepository.findActiveInGroup(groupId, user.userId);
            if (!mine) throw new AppError(404, "NOT_FOUND", "Group not found");
        }

        const memberships = await membershipRepository.listActiveInGroup(groupId);
        const students = await studentDirectory.list();
        return memberships.map((m) => ({
            ...m,
            studentName: students.find((s) => s.id === m.studentId)?.name ?? "Unknown student",
        }));
    },
};