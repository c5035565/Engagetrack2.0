import dotenv from "dotenv";

dotenv.config({ path: ".env.test", override: true });
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-key-for-vitest";