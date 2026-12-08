import { fetchApi } from "./client";

export interface Group {
    id: number;
    name: string;
    projectId: number;
    createdById: number;
    createdAt: string;
    updatedAt: string;
}

export function createGroup(projectId: number, name: string) {
    return fetchApi<Group>(`/api/projects/${projectId}/groups`, {
        method: "POST",
        body: JSON.stringify({ name }),
    });   
};

export function listGroups(projectId: number) {
    return fetchApi<Group[]>(`/api/projects/${projectId}/groups`);
}

export function removeGroup(projectId: number, groupId: number) {
    return fetchApi<null>(`/api/projects/${projectId}/groups/${groupId}`, { method: "DELETE" });
}
