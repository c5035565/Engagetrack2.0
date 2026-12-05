import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client";

const dbUrl = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST ?? dbUrl?.hostname ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? dbUrl?.port ?? 3306),
  user: process.env.DATABASE_USER ?? decodeURIComponent(dbUrl?.username ?? "root"),
  password: process.env.DATABASE_PASSWORD ?? decodeURIComponent(dbUrl?.password ?? ""),
  database: process.env.DATABASE_NAME ?? dbUrl?.pathname.replace(/^\//, "") ?? "engagetrack",
  connectionLimit: 5,
  allowPublicKeyRetrieval: true,
});

export const prisma = new PrismaClient({ adapter });