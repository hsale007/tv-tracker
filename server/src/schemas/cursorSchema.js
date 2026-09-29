import * as z from "zod";

export const cursorSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  createdAt: z.iso.datetime().optional(),
});
