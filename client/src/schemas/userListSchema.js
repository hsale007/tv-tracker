import * as z from "zod";

export const userListSchema = z.object({
  listName: z.string().min(1).max(1024),
});
