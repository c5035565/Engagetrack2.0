import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { fakeToken, lecturer, student } from "./helpers/fakeAuth";
import { inDays } from "./helpers/dates";
import { resetDb } from "./helpers/resetDb";
import { createTestUsers } from "./helpers/users";

const auth = (user = lecturer) => `Bearer ${fakeToken(user)}`;
const day = (n: number) => new Date(inDays(n));
const JOES = 101; 
const JAMES = 2;

let projectId: number;
let otherProjectId: number;
let groupA: number;
let groupB: number;
let otherGroup: number;

const membersUrl = (gid = groupA, pid = projectId) => `/api/projects/${pid}/groups/${gid}/members`;

const add = (studentId: unknown, gid = groupA, pid = projectId, user = lecturer) =>
    request(app).post(membersUrl(gid, pid)).set("Authorization", auth(user)).send({ studentId });

const removeMember = (studentId: number, gid = groupA) =>
    request(app).delete(`${membersUrl(gid)}/${studentId}`).set("Authorization", auth());

beforeEach(async () => {
    await resetDb();
    await createTestUsers();

    const project = await prisma.project.create({ data: { name: "Web Apps", createdById: 1, startDate: day(-5), deadline: day(30) } });
    const other = await prisma.project.create({ data: { name: "University Website", createdById: 1, startDate: day(-5), deadline: day(30) } });
    projectId = project.id;
    otherProjectId = other.id;
    groupA = (await prisma.projectGroup.create({ data: { name: "Group A", projectId, createdById: 1 } })).id;
    groupB = (await prisma.projectGroup.create({ data: { name: "Group B", projectId, createdById: 1 } })).id;
    otherGroup = (await prisma.projectGroup.create({ data: { name: "Group A", projectId: otherProjectId, createdById: 1 } })).id;
});

afterAll(async () => {
    await prisma.$disconnect();
});

//adding member
describe("POST .../members", () => {
    it("adds a student and a lecturer id who added them (201)", async () => {
        const res = await add(JOES);
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            studentId: JOES, groupId: groupA, status: "Active", addedById: lecturer.userId, studentName: "Joes Brown",
        });
    });

    it("rejects a student who is already in another group of the same project (409)", async () => {
        await add(JOES, groupA);
        const res = await add(JOES, groupB);
        expect(res.status).toBe(409);
        expect(res.body.error.code).toBe("ALREADY_GROUPED");
    });

    it("rejects adding the same student again to the same group (409)", async () => {
        await add(JOES);
        const res = await add(JOES);
        expect(res.status).toBe(409);
    });

    it("allows the same student to be in groups of different projects (201)", async () => {
        await add(JOES);
        const res = await add(JOES, otherGroup, otherProjectId);
        expect(res.status).toBe(201);
    });

    it("rejects a missing studentId (400)", async () => {
        const res = await add(undefined);
        expect(res.status).toBe(400);
    });

    it("returns 404 when the group belongs to a different project", async () => {
        const res = await add(JOES, otherGroup, projectId);
        expect(res.status).toBe(404);
    });

    it("rejects student adding student (403)", async () => {
        const res = await add(JOES, groupA, projectId, student);
        expect(res.status).toBe(403);
    });
});

//removing members
describe("DELETE .../members/:studentId", () => {
    it("removes the student from a group but keeps in history (204)", async () => {
        await add(JOES);
        const res = await removeMember(JOES);
        expect(res.status).toBe(204);

        const history = await prisma.groupMembership.findMany({ where: { studentId: JOES } });
        expect(history).toHaveLength(1); 
        expect(history[0]).toMatchObject({ status: "Removed", removedById: lecturer.userId });
        expect(history[0].removedAt).not.toBeNull();
    });

    it("returns 404 when the student is not in the group", async () => {
        const res = await removeMember(JAMES);
        expect(res.status).toBe(404);
    });
});

//list members
describe("GET .../members", () => {
    it("lists only active members", async () => {
        await add(JOES);
        await add(JAMES);
        await removeMember(JAMES);
        const res = await request(app).get(membersUrl()).set("Authorization", auth());
        expect(res.status).toBe(200);
        expect(res.body.map((m: { studentName: string }) => m.studentName)).toEqual(["Joes Brown"]);
    });
});