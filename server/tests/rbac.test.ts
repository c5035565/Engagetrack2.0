import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { inDays } from "./helpers/dates";
import { admin, fakeToken, lecturer, student } from "./helpers/fakeAuth";
import { resetDb } from "./helpers/resetDb";

const auth = (user: Parameters<typeof fakeToken>[0]) => `Bearer ${fakeToken(user)}`;
const day = (n: number) => new Date(inDays(n));

let projectId: number;
let groupId: number;

beforeEach(async () => {
  await resetDb();
  const project = await prisma.project.create({
    data: {
      name: "RBAC Test Project",
      createdById: 1,
      startDate: day(-5),
      deadline: day(15),
    },
  });
  projectId = project.id;

  const group = await prisma.projectGroup.create({
    data: {
      name: "Team Alpha",
      projectId,
      createdById: 1,
    },
  });
  groupId = group.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("RBAC Enforcement (US-S1-02)", () => {
  describe("AC-S1-02.2: Unauthenticated requests return 401", () => {
    it("rejects unauthenticated requests to project endpoints with 401", async () => {
      const endpoints = [
        request(app).get("/api/projects"),
        request(app).get(`/api/projects/${projectId}`),
        request(app).post("/api/projects").send({ name: "New", startDate: inDays(1), deadline: inDays(10) }),
        request(app).put(`/api/projects/${projectId}`).send({ name: "Updated", startDate: inDays(1), deadline: inDays(10) }),
        request(app).delete(`/api/projects/${projectId}`),
      ];

      for (const req of endpoints) {
        const res = await req;
        expect(res.status).toBe(401);
      }
    });

    it("rejects unauthenticated requests to group endpoints with 401", async () => {
      const endpoints = [
        request(app).get(`/api/projects/${projectId}/groups`),
        request(app).post(`/api/projects/${projectId}/groups`).send({ name: "Team Beta" }),
        request(app).delete(`/api/projects/${projectId}/groups/${groupId}`),
      ];

      for (const req of endpoints) {
        const res = await req;
        expect(res.status).toBe(401);
      }
    });

    it("rejects malformed or invalid JWT tokens with 401", async () => {
      const res = await request(app)
        .get("/api/projects")
        .set("Authorization", "Bearer invalid.jwt.token");
      expect(res.status).toBe(401);
    });
  });

  describe("AC-S1-02.1: Student role is forbidden (403) on Lecturer/Admin routes", () => {
    it("denies Student access across all project endpoints with 403", async () => {
      const token = auth(student);
      const endpoints = [
        request(app).get("/api/projects").set("Authorization", token),
        request(app).get(`/api/projects/${projectId}`).set("Authorization", token),
        request(app)
          .post("/api/projects")
          .set("Authorization", token)
          .send({ name: "Student Project", startDate: inDays(1), deadline: inDays(10) }),
        request(app)
          .put(`/api/projects/${projectId}`)
          .set("Authorization", token)
          .send({ name: "Hacked", startDate: inDays(1), deadline: inDays(10) }),
        request(app).delete(`/api/projects/${projectId}`).set("Authorization", token),
      ];

      for (const req of endpoints) {
        const res = await req;
        expect(res.status).toBe(403);
      }
    });

    it("denies Student access across all group endpoints with 403", async () => {
      const token = auth(student);
      const endpoints = [
        request(app).get(`/api/projects/${projectId}/groups`).set("Authorization", token),
        request(app)
          .post(`/api/projects/${projectId}/groups`)
          .set("Authorization", token)
          .send({ name: "Unauthorized Group" }),
        request(app).delete(`/api/projects/${projectId}/groups/${groupId}`).set("Authorization", token),
      ];

      for (const req of endpoints) {
        const res = await req;
        expect(res.status).toBe(403);
      }
    });
  });

  describe("AC-S1-02.1: Lecturer and Admin roles are permitted", () => {
    it("allows both Lecturer and Admin to access project and group routes", async () => {
      for (const roleUser of [lecturer, admin]) {
        const token = auth(roleUser);

        const projectsRes = await request(app).get("/api/projects").set("Authorization", token);
        expect(projectsRes.status).toBe(200);

        const groupsRes = await request(app)
          .get(`/api/projects/${projectId}/groups`)
          .set("Authorization", token);
        expect(groupsRes.status).toBe(200);
      }
    });
  });
});