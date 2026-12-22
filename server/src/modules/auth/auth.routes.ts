import crypto from "node:crypto";
import { Router } from "express";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../lib/errors";
import { sendPasswordResetEmail } from "../../lib/mailer";

export const authRouter = Router();

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 60 minutes
const GENERIC_RESET_MESSAGE =
  "If an account with that email exists, a password reset link has been sent.";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

authRouter.post("/forgot-password", async (req, res, next) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email) {
      throw new AppError(400, "VALIDATION_ERROR", "Email is required");
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

      await prisma.passwordresettoken.create({
        data: {
          tokenHash,
          userId: user.id,
          expiresAt,
        },
      });

      await sendPasswordResetEmail(user.email, rawToken);
    }

    res.status(200).json({ message: GENERIC_RESET_MESSAGE });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/reset-password", async (req, res, next) => {
  try {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";

    if (!token) {
      return res.status(400).json({
        error: {
          code: "INVALID_TOKEN",
          message: "Invalid or expired reset token",
        },
      });
    }

    if (password.length < 8) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Password must be at least 8 characters"
      );
    }

    const tokenHash = hashToken(token);
    const resetRecord = await prisma.passwordresettoken.findUnique({
      where: { tokenHash },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt !== null ||
      resetRecord.expiresAt.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        error: {
          code: "INVALID_TOKEN",
          message: "Invalid or expired reset token",
        },
      });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: {
          passwordHash: hashPassword(password),
          updatedAt: new Date(),
        },
      }),
      prisma.passwordresettoken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      }),
    ]);

    res.status(200).json({ message: "Password has been reset successfully." });
  } catch (err) {
    next(err);
  }
});