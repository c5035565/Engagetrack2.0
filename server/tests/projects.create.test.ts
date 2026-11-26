import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { fakeToken, lecturer, student } from "./helpers/fakeAuth";

const url = "/api/projects";
const auth = (user = lecturer) => `Bearer ${fakeToken(user)}`;

beforeEach(async () => {
  await prisma.project.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/projects (US-S2-01)", () => {
    it("lecturer creates a project (201)", async () => {
        const res = await request(app)
        .post(url)
        .set("Authorization", auth())
        .send({ name: "Schedule Organizer", description: "Year 2 Semester 1 Programming (C#)" });

        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ name: "Schedule Organizer", status: "Active", createdById: lecturer.userId });
        const saved = await prisma.project.findUnique({ where: { id: res.body.id } });
        expect(saved).not.toBeNull();
    });

    it("rejects a blank name (400)", async () => {
        const res = await request(app).post(url).set("Authorization", auth()).send({ name: "   " });
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe("VALIDATION_FAILED");
        expect(await prisma.project.count()).toBe(0);
    });

    it("rejects a duplicate name, ignoring case (409)", async () => {
        await prisma.project.create({ data: { name: "Schedule Organizer", createdById: 1 } });
        const res = await request(app).post(url).set("Authorization", auth()).send({ name: "schedule organizer" });
        expect(res.status).toBe(409);
    });

    it("rejects a request with no token (401)", async () => {
        const res = await request(app).post(url).send({ name: "X" });
        expect(res.status).toBe(401);
    });

    it("rejects a student (403)", async () => {
        const res = await request(app).post(url).set("Authorization", auth(student)).send({ name: "X" });
        expect(res.status).toBe(403);
    });
});