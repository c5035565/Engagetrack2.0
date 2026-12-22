export interface SentEmail {
  to: string;
  subject: string;
  text: string;
  resetToken?: string;
}

export const sentEmails: SentEmail[] = [];

export function clearSentEmails() {
  sentEmails.length = 0;
}

export async function sendPasswordResetEmail(to: string, resetToken: string) {
  const baseUrl = process.env.CLIENT_URL ?? "http://localhost:5173";
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

  const email: SentEmail = {
    to,
    subject: "EngageTrack Password Reset",
    text: `You requested a password reset. Use this link within 60 minutes:\n${resetUrl}`,
    resetToken,
  };

  sentEmails.push(email);

  if (process.env.NODE_ENV !== "test") {
    console.log(`[mailer] Password reset link for ${to}: ${resetUrl}`);
  }
}