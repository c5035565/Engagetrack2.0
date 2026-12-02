import { fakeToken, lecturer, student } from "./helpers/fakeAuth";
import { prisma } from "../src/lib/prisma";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import request from "supertest";
import { inDays } from "./helpers/dates";
import { resetDb } from "./helpers/resetDb";

const url = "/api/projects";
const auth = (user = lecturer) => `Bearer ${fakeToken(user)}`;
const names = (body: { name: string }[]) => body.map((p) => p.name);
const day = (n: number) => new Date(inDays(n));

beforeEach(async () => {
    await resetDb();
    await prisma.project.createMany({
        data: [
            { name: "Engagement Track System", createdById: 1, startDate: day(-10), deadline: day(20) },  
            { name: "University Website", createdById: 1, startDate: day(-10), deadline: day(0) },       
            { name: "Old Project", createdById: 1, startDate: day(-60), deadline: day(-1) },     
            { name: "Real Estate Management", createdById: 1, startDate: day(-10), deadline: day(20), status: "Removed" }, 
        ],
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("GET /api/projects (US-S2-04)", () => {
    it("displays current projects by default", async () => {
        const res = await request(app).get(url).set("Authorization", auth());
        expect(res.status).toBe(200);
        expect(names(res.body)).toEqual(["Engagement Track System", "University Website"]);
    });

    it("displays past projects only when period=past", async () => {
        const res = await request(app).get(url).query({ period: "past" }).set("Authorization", auth());
        expect(names(res.body)).toEqual(["Old Project"]);
    });

    it("shows all projects that are not removed when period=all", async () => {
        const res = await request(app).get(url).query({ period: "all" }).set("Authorization", auth());
        expect(names(res.body)).toEqual(["Engagement Track System", "Old Project", "University Website"]);
    });

    it("filter search and period", async () => {
        const res = await request(app).get(url).query({ search: "Engagement", period: "all" }).set("Authorization", auth());
        expect(names(res.body)).toEqual(["Engagement Track System"]);
    });

    it("rejects an unknown period (400)", async () => {
        const res = await request(app).get(url).query({ period: "ddsd" }).set("Authorization", auth());
        expect(res.status).toBe(400);
    });

    it("rejects a request with no token (401)", async () => {
        const res = await request(app).get(url);
        expect(res.status).toBe(401);
    });

    it("rejects a student (403)", async () => {
        const res = await request(app).get(url).set("Authorization", auth(student));
        expect(res.status).toBe(403);
    });
});