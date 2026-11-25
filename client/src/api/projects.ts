import { fetchApi } from "./client";

export interface Project {
    id: number;
    name: string;
    description: string | null;
    status: "Active" | "Removed";
    createdById: number;
    createdAt: string;
    updatedAt: string;
}

export function createProject(input: { name: string; description?: string }) {
    return fetchApi<Project>("/api/projects", {
        method: "POST",
        body: JSON.stringify(input),
    });
}