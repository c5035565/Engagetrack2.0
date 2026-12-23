import request from "supertest";
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import {
  clearSessionActivity,
  SESSION_TIMEOUT_MS,
} from "../src/middleware/auth";
import { fakeToken, lecturer } from "./helpers/fakeAuth";
import { resetDb } from "./helpers/resetDb";

const auth = (token: string) => `Bearer ${token}`;

beforeEach(async () => {
  await resetDb();
  clearSessionActivity();
  vi.useRealTimers();
});

afterAll(async () => {
  vi.useRealTimers();
  await prisma.$disconnect();
});

describe("Session Timeout / Inactivity Auto-Logout (US-S1-03)", () => {
  it("allows requests within the 30-minute inactivity window", async () => {
    const token = fakeToken(lecturer);
    const start = Date.now();
    vi.setSystemTime(start);

    const first = await request(app)
      .get("/api/projects")
      .set("Authorization", auth(token));
    expect(first.status).toBe(200);

    // Advance 29 minutes (still active)
    vi.setSystemTime(start + 29 * 60 * 1000);

    const second = await request(app)
      .get("/api/projects")
      .set("Authorization", auth(token));
    expect(second.status).toBe(200);
  });

  it("rejects a token with 401 SESSION_EXPIRED after 30 minutes of inactivity", async () => {
    const token = fakeToken(lecturer);
    const start = Date.now();
    vi.setSystemTime(start);

    const first = await request(app)
      .get("/api/projects")
      .set("Authorization", auth(token));
    expect(first.status).toBe(200);

    // Advance past 30 minutes
    vi.setSystemTime(start + SESSION_TIMEOUT_MS + 1000);

    const expired = await request(app)
      .get("/api/projects")
      .set("Authorization", auth(token));
    expect(expired.status).toBe(401);
    expect(expired.body?.error?.code).toBe("SESSION_EXPIRED");
  });

  it("refreshes the inactivity window on each request", async () => {
    const token = fakeToken(lecturer);
    const start = Date.now();
    vi.setSystemTime(start);

    const first = await request(app)
      .get("/api/projects")
      .set("Authorization", auth(token));
    expect(first.status).toBe(200);

    // Activity at 20 minutes resets the 30-minute timer
    vi.setSystemTime(start + 20 * 60 * 1000);
    const second = await request(app)
      .get("/api/projects")
      .set("Authorization", auth(token));
    expect(second.status).toBe(200);

    // At 40 minutes total (only 20 minutes since last activity), still valid
    vi.setSystemTime(start + 40 * 60 * 1000);
    const third = await request(app)
      .get("/api/projects")
      .set("Authorization", auth(token));
    expect(third.status).toBe(200);
  });
});