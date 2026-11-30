import { z } from "zod";

// Create Project
export const createProjectSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be 100 characters or fewer"),
  description: z.string().trim().max(1000, "Description must be 1000 characters or fewer").optional(),
  startDate: z.iso.date("Start date must be a valid date").transform((d) => new Date(d)),
  deadline: z.iso.date("Deadline must be a valid date").transform((d) => new Date(d)),
}).refine((p) => p.startDate < p.deadline, {
  message: "Deadline must be after the start date",
  path: ["deadline"],
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;


// Project list and search
export const projectListSchema = z.object({
  search: z.string().trim().max(100, "Search must be 100 characters or fewer").optional(),
  period: z.enum(["current", "past", "all"], "Period must be current, past or all").default("current"),
});

export type ProjectListQuery = z.infer<typeof projectListSchema>;
export type Period = ProjectListQuery["period"];


// Updating or Editing Project
export const editProjectSchema = createProjectSchema;
export type EditProjectInput = z.infer<typeof editProjectSchema>;

