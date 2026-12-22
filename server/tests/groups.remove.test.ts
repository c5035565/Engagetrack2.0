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
let groupId: number;
const url = (projId = projectId, gpId = groupId) => `/api/projects/${projId}/groups/${gpId}`;

beforeEach(async () => {
    await resetDb();

    const project = await prisma.project.create({
        data: { name: "Web Apps", createdById: 1, startDate: day(-5), deadline: day(30) },
    });

    const next = await prisma.project.create({
        data: { name: "University Website", createdById: 1, startDate: day(0), deadline: day(40) },
    });

    const group = await prisma.projectGroup.create({ 
        data: { name: "Group A", projectId: project.id, createdById: 1 } 
    });

    projectId = project.id;
    nextProjectId = next.id;
    groupId = group.id;
});

afterAll(async () => {
    await prisma.$disconnect();
})

describe("DELETE /api/projects/:projectId/groups/:groupId", () => {
    it ("lecturer removes a project group and its status becomes Removed", async() => {
        const res = await request(app).delete(url()).set("Authorization", auth());
        console.log(res.body);
        expect(res.status).toBe(204);

        const removed = await prisma.projectGroup.findUnique({ where: { id: groupId }});
        expect(removed?.status).toBe("Removed");
    });

    it("refuses to remove a group with members (409)", async () => {
        await prisma.groupMembership.create({ data: { groupId, studentId: 101, addedById: 1 } });
        const res = await request(app).delete(url()).set("Authorization", auth());
        expect(res.status).toBe(409);
        expect(res.body.error.code).toBe("GROUP_HAS_MEMBERS");
    });

    it("rejects a request with no token (401)", async () => {
        const res = await request(app).delete(url());
        expect(res.status).toBe(401);
    });

    it("rejects a student (403)", async () => {
        const res = await request(app).delete(url()).set("Authorization", auth(student));
        expect(res.status).toBe(403);
    });
})