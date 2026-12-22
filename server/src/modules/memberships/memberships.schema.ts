import { z } from "zod";
import { groupParamsSchema } from "../groups/groups.schema";

export const addMemberSchema = z.object({
    studentId: z.number("Choose a student").int().positive("Choose a student"),
});

//copies groupParamsSchema
export const memberParamsSchema = groupParamsSchema.extend({
    studentId: z.coerce.number().int().positive("Student id must be a positive whole number"),
});