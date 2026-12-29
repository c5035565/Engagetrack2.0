import express from "express"; 
import { adminRouter } from "./modules/admin/admin.routes";
import { prisma } from "./lib/prisma";
import { projectsRouter } from "./modules/projects/projects.routes";
import { groupsRouter } from "./modules/groups/groups.routes";
import { membersRouter } from "./modules/memberships/memberships.routes";
import { studentsRouter } from "./modules/students/students.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { devAuthRouter } from "./dev/devAuth.routes";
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
app.use("/api/admin", adminRouter);
app.use("/api/auth", authRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/projects/:projectId/groups", groupsRouter);
app.use("/api/projects/:projectId/groups/:groupId/members", membersRouter);
app.use("/api/students", studentsRouter);

if (process.env.ENABLE_DEV_AUTH === "true") {
    app.use("/api/dev", devAuthRouter);
}

// Must stay LAST: it catches errors from every route above it
app.use(errorHandler);