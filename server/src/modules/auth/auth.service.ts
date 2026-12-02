import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../../lib/errors";
import { authRepository } from "./auth.repository";
import type { LoginInput } from "./auth.schema";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export const authService = {
  async login(input: LoginInput) {
    const user = await authRepository.findByEmail(input.email);

    if (!user) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    if (!user.isActive) {
      throw new AppError(403, "ACCOUNT_DISABLED", "This account has been deactivated");
    }

    if (user.lockoutEnd && user.lockoutEnd > new Date()) {
      throw new AppError(
        423,
        "ACCOUNT_LOCKED",
        "Account temporarily locked due to too many failed attempts. Try again later."
      );
    }

    const passwordValid = await bcrypt.compare(input.password, user.passwordHash);

    if (!passwordValid) {
      const nextAttempts = user.failedLoginAttempts + 1;
      const lockoutEnd =
        nextAttempts >= MAX_FAILED_ATTEMPTS
          ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
          : null;

      await authRepository.recordFailedAttempt(user.id, nextAttempts, lockoutEnd);
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    if (user.failedLoginAttempts > 0 || user.lockoutEnd !== null) {
      await authRepository.resetLoginAttempts(user.id);
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  },
};