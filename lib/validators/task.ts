
import { z } from "zod";

export const createTaskSchema = z.object({
  initiatorId: z.number(),
  subject: z.string().min(3),
  description: z.string().optional(),
  assignees: z.array(z.number()),
  dueDate: z.string(),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  isGroupTask: z.enum(["Y", "N"])
});