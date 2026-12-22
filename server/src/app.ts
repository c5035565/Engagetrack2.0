import express from "express";
import { prisma } from "./lib/prisma";
import { projectsRouter } from "./modules/projects/projects.routes";
import { devAuthRouter } from "./dev/devAuth.routes";
import { errorHandler } from "./middleware/errorHandler";
import { groupsRouter } from "./modules/groups/groups.routes"; 

import { authRouter } from "./modules/auth/auth.routes";
// ...


export const app = express();
app.use(express.json());

app.get("/api/system", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/system/db", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ database: "ok" });
});

app.use("/api/projects", projectsRouter);
app.use("/api/projects/:projectId/groups", groupsRouter);



if (process.env.ENABLE_DEV_AUTH === "true") {
  app.use("/api/dev", devAuthRouter);
}

app.use(errorHandler); 
app.use("/api/auth", authRouter);