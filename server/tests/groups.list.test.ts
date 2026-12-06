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

describe("GET /api/projects/:projectId/groups (US-S3-01)", () => {
    it("list active groups that only belong to this project in an alphabetical order", async() => {
        await prisma.projectGroup.createMany({
            data: [
                { name: "Group A", projectId, createdById: 1, status: "Removed" },
                { name: "Group B", projectId, createdById: 1, status: "Active" },
                { name: "Group A", projectId: nextProjectId, createdById: 1, status: "Active"},
                { name: "Group C", projectId, createdById: 2, status: "Active" },
            ]
        });

        const res = await request(app).get(url()).set("Authorization", auth());
        expect(res.status).toBe(200);
        expect(res.body.map((g: { name: string }) => g.name)).toEqual(["Group B", "Group C"]); 
    });

    it("returns 404 when the project does not exist", async () => {
        const res = await request(app).get(url(100000)).set("Authorization", auth());
        expect(res.status).toBe(404);
    });
});