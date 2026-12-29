import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { authenticate, requireRole } from "../../middleware/auth";

export const adminRouter = Router();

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

    // Random placeholder password — user sets their real one via Forgot/Reset Password
    const tempPassword = crypto.randomBytes(24).toString("hex");
    const passwordHash = await bcrypt.hash(tempPassword, 10);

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