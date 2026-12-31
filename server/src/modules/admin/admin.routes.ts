import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { authenticate, requireRole } from "../../middleware/auth";
import { sendPasswordResetEmail } from "../../lib/mailer";

export const adminRouter = Router();

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 60 minutes

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

// Every route here requires a logged-in Admin
adminRouter.use(authenticate, requireRole("Admin"));

const createUserSchema = z.object({
  email: z.string().email().max(255),
  fullName: z.string().trim().min(2).max(100),
  role: z.enum(["Student", "Lecturer", "Admin"]),
});

const updateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["Student", "Lecturer", "Admin"]).optional(),
  isActive: z.boolean().optional(),
});

// GET /api/admin/users
adminRouter.get("/users", async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/users
adminRouter.post("/users", async (req, res, next) => {
  try {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: "Invalid user data", details: parsed.error.flatten() });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }

    // Random placeholder password — user sets their real one via setup email
    const tempPassword = crypto.randomBytes(24).toString("hex");
    const passwordHash = hashPassword(tempPassword);

    const created = await prisma.user.create({
      data: {
        email,
        fullName: parsed.data.fullName,
        role: parsed.data.role,
        passwordHash,
        isActive: true,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Generate single-use setup token and send welcome/setup email (AC-S9-01.1)
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await prisma.passwordresettoken.create({
      data: {
        tokenHash,
        userId: created.id,
        expiresAt,
      },
    });

    await sendPasswordResetEmail(created.email, rawToken);

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/users/:id
adminRouter.patch("/users/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid user ID." });
    }

    const parsed = updateUserSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: "Invalid update data", details: parsed.error.flatten() });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...parsed.data,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/users/:id
adminRouter.delete("/users/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid user ID." });
    }

    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (err: any) {
    if (err?.code === "P2003") {
      return res.status(409).json({
        error:
          "Cannot delete user with existing records. Deactivate them instead.",
      });
    }
    if (err?.code === "P2025") {
      return res.status(404).json({ error: "User not found." });
    }
    next(err);
  }
});
