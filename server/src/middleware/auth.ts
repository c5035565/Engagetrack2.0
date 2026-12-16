import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../lib/errors";

export type Role = "Lecturer" | "Student"| "Admin";
export interface AuthUser { userId: number; role: Role }

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "UNAUTHENTICATED", "Login required");
  }
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET!) as AuthUser;
    req.user = { userId: payload.userId, role: payload.role };
  } catch {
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