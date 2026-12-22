import { fetchApi } from "./client";

export interface Student {
    id: number;
    name: string;
    email: string;
}

export function listStudents() {
    return fetchApi<Student[]>("/api/students");
}