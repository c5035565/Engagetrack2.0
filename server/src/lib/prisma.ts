import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client";

// DATABASE_SSL=true for deployment
const useSsl = process.env.DATABASE_SSL === "true";

const adapter = new PrismaMariaDb({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 3306), // TiDB 4000 port
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    connectionLimit: 5,
    ssl: useSsl ? { rejectUnauthorized: true } : undefined,
    allowPublicKeyRetrieval: useSsl ? undefined : true,
});

export const prisma = new PrismaClient({ adapter });