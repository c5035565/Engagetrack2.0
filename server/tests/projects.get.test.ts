import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { fakeToken, lecturer, student } from "./helpers/fakeAuth";
import { inDays } from "./helpers/dates";
import { resetDb } from "./helpers/resetDb";

const auth = (user = lecturer) => `Bearer ${fakeToken(user)}`;
let projectId: number;

beforeEach(async () => {
    await resetDb();
    const project = await prisma.project.create({
        data: { name: "Web Apps", description: "Any web application", createdById: 1, startDate: new Date(inDays(0)), deadline: new Date(inDays(30)) },
    });
    projectId = project.id;
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("GET /api/projects/:id", () => {
    it("returns the project and its details (200)", async () => {
        const res = await request(app).get(`/api/projects/${projectId}`).set("Authorization", auth());
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Web Apps");
        expect(res.body.description).toBe("Any web application");
        expect(res.body.startDate.slice(0, 10)).toBe(inDays(0));
        expect(res.body.deadline.slice(0, 10)).toBe(inDays(30));
    });

    it("returns 404 for a project that does not exist", async () => {
        const res = await request(app).get("/api/projects/100000").set("Authorization", auth());
        expect(res.status).toBe(404);
    });

    it("returns 404 for a removed project", async () => {
        await prisma.project.update({ where: { id: projectId }, data: { status: "Removed" } });
        const res = await request(app).get(`/api/projects/${projectId}`).set("Authorization", auth());
        expect(res.status).toBe(404);
    });

    it("rejects a request with no token (401)", async () => {
        const res = await request(app).get(`/api/projects/${projectId}`);
        expect(res.status).toBe(401);
    });

    it("rejects a student (403)", async () => {
        const res = await request(app).get(`/api/projects/${projectId}`).set("Authorization", auth(student));
        expect(res.status).toBe(403);
    });
});