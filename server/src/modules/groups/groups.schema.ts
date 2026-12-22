import { z } from "zod";

export const projectIdParamSchema = z.object({
    projectId: z.coerce.number().int().positive("Project id must be a positive whole number"),
});

export const groupParamsSchema = z.object({
    projectId: z.coerce.number().int().positive("Project id must be a positive whole number"),
    groupId: z.coerce.number().int().positive("Group id must be a positive whole number"),
});

export const createGroupSchema = z.object({
    name: z.string().trim().min(1, "Group name is required").max(100, "Group name must be 100 characters or fewer"),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;