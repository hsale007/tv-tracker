import * as z from "zod";

export const listSchema = z.object({
  listSlug: z.string().min(1),
});
