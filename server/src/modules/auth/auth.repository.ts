import { prisma } from "../../lib/prisma";

export const authRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  recordFailedAttempt(userId: number, failedLoginAttempts: number, lockoutEnd: Date | null) {
    return prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts, lockoutEnd },
    });
  },

  resetLoginAttempts(userId: number) {
    return prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts: 0, lockoutEnd: null },
    });
  },
};