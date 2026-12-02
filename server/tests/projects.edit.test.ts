import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { fakeToken, lecturer, student } from "./helpers/fakeAuth";
import { inDays } from "./helpers/dates";
import { resetDb } from "./helpers/resetDb";

const auth = (user = lecturer) => `Bearer ${fakeToken(user)}`;
const day = (n: number) => new Date(inDays(n));

const sample = (updates: Record<string, unknown> = {}) => ({
    name: "University Website",
    description: "text",
    startDate: inDays(1),
    deadline: inDays(60),
    ...updates,
});

let projectId: number;
const url = () => `/api/projects/${projectId}`;

beforeEach(async () => {
    await resetDb();
    const project = await prisma.project.create({
        data: { name: "Web Apps", createdById: 1, startDate: day(0), deadline: day(40) }
    });
    projectId = project.id;

    await prisma.project.create({
        data: { name: "Hospital Management System", createdById: 1, startDate: day(-10), deadline: day(20)}
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("PUT /api/projects/:id (US-S2-03)", () => {
    it("lecturer edits a project (200)", async () => {
        const res = await request(app).put(url()).set("Authorization", auth())
            .send(sample({ name: "University Web App"}));
        expect(res.status).toBe(200);

        const saved = await prisma.project.findUnique({ where: {id: projectId}});
        expect(saved?.name).toBe("University Web App");
        expect(saved?.description).toBe("text");
    });

    it("allows editing other fields without changing the project name (200)", async() => {
        const res = await request(app).put(url()).set("Authorization", auth()).send(sample({ name: "Web Apps" }));
        expect(res.status).toBe(200);
    })

    it("rejects updating to another project's name, ignoring case (409)", async () => {
        const res = await request(app).put(url()).set("Authorization", auth())
            .send(sample({ name: "hospital management system" }));
        expect(res.status).toBe(409);
    });

    it("returns 404 for a project that does not exist", async () => {
        const res = await request(app).put("/api/projects/100000").set("Authorization", auth()).send(sample());
        expect(res.status).toBe(404);
    });

    it("returns 404 for a removed project", async () => {
        await prisma.project.update({ where: { id: projectId }, data: { status: "Removed" } });
        const res = await request(app).put(url()).set("Authorization", auth()).send(sample());
        expect(res.status).toBe(404);
    });

    it("rejects changing to invalid deadline that starts before the start date (400)", async () => {
        const res = await request(app).put(url()).set("Authorization", auth())
            .send(sample({ startDate: inDays(10), deadline: inDays(5) }));
        expect(res.status).toBe(400);
    });

    it("rejects a request with no token (401)", async () => {
        const res = await request(app).put(url()).send(sample());
        expect(res.status).toBe(401);
    });

    it("rejects a student (403)", async () => {
        const res = await request(app).put(url()).set("Authorization", auth(student)).send(sample());
        expect(res.status).toBe(403);
    });
});