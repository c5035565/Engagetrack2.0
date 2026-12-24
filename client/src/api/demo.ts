import { fetchApi } from "./client";

export interface DemoUser {
    id: number;
    name: string;
    role: "Lecturer" | "Student" | "Admin";
}

export function listDemoUsers() {
    return fetchApi<DemoUser[]>("/api/demo/users");
}

export function demoLogin(userId: number) {
    return fetchApi<{ token: string; user: DemoUser }>("/api/demo/login", {
        method: "POST",
        body: JSON.stringify({ userId }),
    });
}