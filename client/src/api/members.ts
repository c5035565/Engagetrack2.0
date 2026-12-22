import { fetchApi } from "./client";

export interface Member {
    id: number;
    groupId: number;
    studentId: number;
    studentName: string;
    status: "Active" | "Removed";
    addedById: number;
    addedAt: string;
}

export function listMembers(projectId: number, groupId: number) {
    return fetchApi<Member[]>(`/api/projects/${projectId}/groups/${groupId}/members`);
}

export function addMember(projectId: number, groupId: number, studentId: number) {
    return fetchApi<Member>(`/api/projects/${projectId}/groups/${groupId}/members`, {
        method: "POST",
        body: JSON.stringify({ studentId }),
    });
}

export function removeMember(projectId: number, groupId: number, studentId: number) {
    return fetchApi<null>(`/api/projects/${projectId}/groups/${groupId}/members/${studentId}`, {
        method: "DELETE",
    });
}
