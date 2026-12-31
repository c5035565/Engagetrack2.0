import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { authenticate } from "../../middleware/auth";

export const profileRouter = Router();

// Every route here requires a logged-in user
profileRouter.use(authenticate);

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string) {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

const githubUsernameSchema = z
  .string()
  .trim()
  .max(39)
  .regex(
    /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/,
    "Invalid GitHub username format."
  )
  .nullable()
  .optional();

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  githubUsername: githubUsernameSchema,
  digestFrequency: z.enum(["Immediate", "Daily", "Weekly"]).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(128),
});

// GET /api/profile
profileRouter.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        githubUsername: true,
        digestFrequency: true,
        createdAt: true,
      },
    });

    if (!profile) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json(profile);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/profile
profileRouter.patch("/", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const parsed = updateProfileSchema.safeParse({
      ...req.body,
      githubUsername:
        req.body.githubUsername === "" ? null : req.body.githubUsername,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid profile data.",
        details: parsed.error.flatten(),
      });
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...parsed.data,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        githubUsername: true,
        digestFrequency: true,
        createdAt: true,
      },
    });

    res.json(updated);
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res
        .status(409)
        .json({ error: "That GitHub username is already linked to another account." });
    }
    next(err);
  }
});

// POST /api/profile/password
profileRouter.post("/password", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const parsed = changePasswordSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid password data.",
        details: parsed.error.flatten(),
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    if (!verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
      return res.status(400).json({ error: "Current password is incorrect." });
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: hashPassword(parsed.data.newPassword),
        updatedAt: new Date(),
      },
    });

    res.json({ message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
});