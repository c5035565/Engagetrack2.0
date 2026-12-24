import express from "express";
import { prisma } from "./lib/prisma";
import { projectsRouter } from "./modules/projects/projects.routes";
import { groupsRouter } from "./modules/groups/groups.routes";
import { membersRouter } from "./modules/memberships/memberships.routes";
import { studentsRouter } from "./modules/students/students.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { demoAuthRouter } from "./dev/demoAuth.routes";
import { errorHandler } from "./middleware/errorHandler";

export const app = express();
app.use(express.json());

app.get("/api/system", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/system/db", async (req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ database: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/projects/:projectId/groups", groupsRouter);
app.use("/api/projects/:projectId/groups/:groupId/members", membersRouter);
app.use("/api/students", studentsRouter);

//demo login (pls commented this out after adding the real login page)
app.use("/api/demo", demoAuthRouter);

// Must stay LAST: it catches errors from every route above it
app.use(errorHandler);