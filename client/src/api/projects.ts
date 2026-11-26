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