import express from "express";  
import { profileRouter } from "./modules/profile/profileroutes";
import { adminRouter } from "./modules/admin/admin.routes";
import { prisma } from "./lib/prisma";
import { projectsRouter } from "./modules/projects/projects.routes";
import { groupsRouter } from "./modules/groups/groups.routes";
import { membersRouter } from "./modules/memberships/memberships.routes";
import { studentsRouter } from "./modules/students/students.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { demoAuthRouter } from "./dev/demoAuth.routes";
import { errorHandler } from "./middleware/errorHandler";
import path from "node:path";
import { fileURLToPath } from "node:url";
import helmet from "helmet";

const clientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));
export const app = express();
app.use(express.json());
app.use(helmet());

app.get("/api/system", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/system/db", async (req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ database: "ok" });
});  
app.use("/api/profile", profileRouter);
app.use("/api/admin", adminRouter);
app.use("/api/auth", authRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/projects/:projectId/groups", groupsRouter);
app.use("/api/projects/:projectId/groups/:groupId/members", membersRouter);
app.use("/api/students", studentsRouter);

//demo login (pls commented this out after adding the real login page)
app.use("/api/demo", demoAuthRouter);

app.use("/api", (req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Not found" } });
});

app.use(express.static(clientDist));
app.use((req, res, next) => {
    if (req.method !== "GET") return next();
    res.sendFile(path.join(clientDist, "index.html"));
});

app.use(errorHandler);