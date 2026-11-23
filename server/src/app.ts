import express from "express";
import { prisma } from "./lib/prisma";

export const app = express();
app.use(express.json());

app.get("/api/system", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/system/db", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ database: "ok" });
});