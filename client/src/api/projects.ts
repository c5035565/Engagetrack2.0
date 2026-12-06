import { fetchApi } from "./client";

export type Period = "current" | "past" | "all";

export interface Project {
    id: number;
    name: string;
    description: string | null;
    status: "Active" | "Removed";
    startDate: string;
    deadline: string;
    createdById: number;
    createdAt: string;
    updatedAt: string;
}

export interface ProjectInput {
    name: string;
    description?: string;
    startDate: string;
    deadline: string;
}

export function createProject(input: { name: string; description?: string; startDate: string; deadline: string; }) {
    return fetchApi<Project>("/api/projects", {
        method: "POST",
        body: JSON.stringify(input),
    });
}

export function listProjects(search: string, period: Period ) {
    const params = new URLSearchParams({ period });
    if (search) params.set("search", search);
    return fetchApi<Project[]>(`/api/projects?${params}`);
}

export function updateProject(id: number, input: ProjectInput) {
    return fetchApi<Project>(`/api/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(input)
    });
}

export function getProject(id: number) {
    return fetchApi<Project>(`/api/projects/${id}`);
}

export function removeProject(id: number) {
    return fetchApi<null>(`/api/projects/${id}`, { method: "DELETE" });
}