import crypto from "node:crypto";
import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { clearSentEmails, sentEmails } from "../src/lib/mailer";

const testEmail = "reset-user@shu.ac.uk";

beforeEach(async () => {
  clearSentEmails();
  await prisma.passwordresettoken.deleteMany();
  await prisma.user.deleteMany({ where: { email: testEmail } });
});

afterAll(async () => {
  await prisma.passwordresettoken.deleteMany();
  await prisma.user.deleteMany({ where: { email: testEmail } });
  await prisma.$disconnect();
});

async function createTestUser() {
  return prisma.user.create({
    data: {
      email: testEmail,
      passwordHash: "initial-hash",
      fullName: "Reset Test User",
      role: "Student",
      updatedAt: new Date(),
    },
  });
}

describe("Password Reset (US-S1-04)", () => {
  it("AC-S1-04.1: emails a single-use token valid for 60 minutes for a registered email", async () => {
    const user = await createTestUser();

    const res = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: user.email });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/If an account with that email exists/i);
    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0].to).toBe(user.email);
    expect(sentEmails[0].resetToken).toBeTruthy();

    const tokenHash = crypto
      .createHash("sha256")
      .update(sentEmails[0].resetToken!)
      .digest("hex");
    const saved = await prisma.passwordresettoken.findUnique({
      where: { tokenHash },
    });
    expect(saved).not.toBeNull();
    expect(saved!.usedAt).toBeNull();

    const ttlMs = saved!.expiresAt.getTime() - Date.now();
    expect(ttlMs).toBeGreaterThan(59 * 60 * 1000);
    expect(ttlMs).toBeLessThanOrEqual(60 * 60 * 1000 + 5000);
  });

  it("AC-S1-04.2: returns a generic success message for an unregistered email without sending mail", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "nonexistent@shu.ac.uk" });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/If an account with that email exists/i);
    expect(sentEmails).toHaveLength(0);
  });

  it("AC-S1-04.3: rejects an expired token with INVALID_TOKEN", async () => {
    const user = await createTestUser();
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    await prisma.passwordresettoken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() - 1000),
      },
    });

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: rawToken, password: "NewPassword123!" });

    expect(res.status).toBe(400);
   expect(res.body?.error?.code ?? res.body?.code).toBe("INVALID_TOKEN");
  });

  it("AC-S1-04.3: resets password once and rejects reusing the same token", async () => {
    const user = await createTestUser();

    await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: user.email });

    const token = sentEmails[0].resetToken!;

    const first = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "NewPassword123!" });
    expect(first.status).toBe(200);

    const updated = await prisma.user.findUnique({ where: { id: user.id } });
    expect(updated!.passwordHash).not.toBe("initial-hash");

    const second = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "AnotherPassword123!" });
    expect(second.status).toBe(400);
    expect(second.body?.error?.code ?? second.body?.code).toBe("INVALID_TOKEN");
  });
});