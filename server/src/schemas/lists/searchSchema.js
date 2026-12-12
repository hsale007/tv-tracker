import * as z from "zod";

export const searchSchema = z.object({
  type: z.enum(["media", "show", "movie"]),
  query: z
    .string()
    .trim()
    .min(2, "Search query must be at least 2 characters")
    .max(200, "Search query cannot exceed 200 characters"),
  page: z.coerce.number().int().min(1).max(500).default(1),
});
