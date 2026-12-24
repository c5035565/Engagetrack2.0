import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../lib/errors";

export type Role = "Lecturer" | "Student" | "Admin";
export interface AuthUser { userId: number; role: Role }

export const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const sessionActivity = new Map<string, number>();

export function recordSessionActivity(token: string, timestamp = Date.now()) {
  sessionActivity.set(token, timestamp);
}

export function invalidateSession(token: string) {
  sessionActivity.delete(token);
}

export function clearSessionActivity() {
  sessionActivity.clear();
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "UNAUTHENTICATED", "Login required");
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;

    const now = Date.now();
    const lastActive = sessionActivity.get(token);
    if (lastActive !== undefined && now - lastActive > SESSION_TIMEOUT_MS) {
      sessionActivity.delete(token);
      throw new AppError(401, "SESSION_EXPIRED", "Session expired due to inactivity");
    }

    sessionActivity.set(token, now);
    req.user = { userId: payload.userId, role: payload.role };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(401, "UNAUTHENTICATED", "Invalid or expired token");
  }

  next();
}

export function requireRole(...roles: Role[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) throw new AppError(401, "UNAUTHENTICATED", "Login required");
        if (!roles.includes(req.user.role)) throw new AppError(403, "FORBIDDEN", "Not allowed");
        next();
    };
}