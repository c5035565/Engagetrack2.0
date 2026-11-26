import { fakeToken, lecturer, student } from "./helpers/fakeAuth";
import { prisma } from "../src/lib/prisma";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import request from "supertest";

const url = "/api/projects";
const auth = (user = lecturer) => `Bearer ${fakeToken(user)}`;
const names = (body: { name: string }[]) => body.map((p) => p.name);

beforeEach(async () => {
    await prisma.project.deleteMany();
    await prisma.project.createMany({
    data: [
      { name: "University Website", createdById: 1 },
      { name: "Schedule Organizer", createdById: 1 },
      { name: "Old Project", createdById: 1, status: "Removed" },
    ],
  });
})

afterAll(async () => {
    await prisma.$disconnect();
});

describe("GET /api/projects (US-S2-04)", () => {
    it("list all active projects (200)", async () => {
        const res = await request(app).get(url)
        .set("Authorization", auth());
        expect(res.status).toBe(200);
        expect(names(res.body)).toEqual(["Schedule Organizer", "University Website" ]);
    });

    it("search projects by name", async () => {
        const res = await request(app).get(url)
        .set("Authorization", auth())
        .query({ search: "Organizer" });
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(names(res.body)).toEqual(["Schedule Organizer"]);
    });

    it("returns an empty list if no projects match the search", async () => {
        const res = await request(app).get(url)
        .set("Authorization", auth())
        .query({ search: "dijri" });
        expect(res.status).toBe(200);
        expect(names(res.body)).toEqual([]);
    });

    it("rejects a request with no token (401)", async () => {
        const res = await request(app).get(url);
        expect(res.status).toBe(401);
    });

    it("rejects a student (403)", async () => {
        const res = await request(app).get(url)
        .set("Authorization", auth(student));
        expect(res.status).toBe(403);
    });
});