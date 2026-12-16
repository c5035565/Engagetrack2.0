import jwt from "jsonwebtoken";
import type { AuthUser } from "../../src/middleware/auth";

export const lecturer: AuthUser = { userId: 1, role: "Lecturer" };
export const student: AuthUser = { userId: 2, role: "Student" };  
export const admin = { userId: 3, role: "Admin" as const };

export function fakeToken(user: AuthUser) {
    return jwt.sign(user, process.env.JWT_SECRET!, { expiresIn: "1h" });
}