import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { fakeToken, lecturer, student } from "./helpers/fakeAuth";
import { inDays } from "./helpers/dates";
import { resetDb } from "./helpers/resetDb";

const auth = (user = lecturer) => `Bearer ${fakeToken(user)}`;
const day = (n: number) => new Date(inDays(n));

let projectId: number;
let nextProjectId: number;
const url = (id = projectId) => `/api/projects/${id}/groups`;

beforeEach(async () => {
    await resetDb();

    const project = await prisma.project.create({
        data: { name: "Web Apps", createdById: 1, startDate: day(-5), deadline: day(30) },
    });

    const next = await prisma.project.create({
        data: { name: "University Website", createdById: 1, startDate: day(0), deadline: day(40) },
    });

    projectId = project.id;
    nextProjectId = next.id;
});

afterAll(async () => {
    await prisma.$disconnect();
})

describe("POST /api/projects/:projectId/groups (US-S3-01)", () => {
    it("lecturer creates a group in a existing project (201)", async() => {
        const res = await request(app).post(url()).set("Authorization", auth()).send(({ name: "Group A"}));
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ name: "Group A", projectId, createdById: lecturer.userId });

        const saved = await prisma.projectGroup.findUnique({ where: { id: res.body.id } });
        expect(saved).not.toBeNull();
    });
   
    it("rejects creating group with no name (400)", async () => {
        const res = await request(app).post(url()).set("Authorization", auth()).send({ name: " " });
        expect(res.status).toBe(400);
    })

    it("returns 404 when the project does not exist", async () => {
        const res = await request(app).post(url(100000)).set("Authorization", auth()).send({ name: "Group A" });
        expect(res.status).toBe(404);
    });

    it("returns 404 when the project was removed", async () => {
        await prisma.project.update({ where: { id: projectId }, data: { status: "Removed" } });
        const res = await request(app).post(url()).set("Authorization", auth()).send({ name: "Group A" });
        expect(res.status).toBe(404);
    });

    it("rejects creating same group name in the same project, ignoring case (409)", async() => {
        await prisma.projectGroup.create({ data: { name: "Group A", projectId, createdById: 1 } });
        const res = await request(app).post(url()).set("Authorization", auth()).send({ name: "group a" });
        expect(res.status).toBe(409);
    });

    it("allows creating same group name in a different project (201)", async () => {
        await prisma.projectGroup.create({ data: {name: "Group A", projectId: nextProjectId, createdById: 1}});
        const res = await request(app).post(url()).set("Authorization", auth()).send({ name: "Group A" });
        expect(res.status).toBe(201);
    });

    it("allows creating same group name with a removed group in a project (201)", async () => {
            await prisma.projectGroup.create({ data: { name: "Group A", projectId,createdById: 1, status: "Removed" }});
            const res = await request(app).post(url()).set("Authorization", auth()).send({ name: "Group A" });
            expect(res.status).toBe(201);
    });

    it("rejects a request with no token (401)", async () => {
        const res = await request(app).post(url()).send({ name: "Group A" });
        expect(res.status).toBe(401);
    });

    it("rejects a student (403)", async () => {
        const res = await request(app).post(url()).set("Authorization", auth(student)).send({ name: "Group A" });
        expect(res.status).toBe(403);
    });
});