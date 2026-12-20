import * as z from "zod";

export const removeListItemSchema = z.object({
  listItemId: z.coerce.number().int().positive(),
});

export const addOrRemoveListItemByMediaSchema = z.object({
  listSlug: z.string().min(1),
  tmdbId: z.coerce.number().int().positive(),
  mediaType: z.enum(["movie", "show"]),
});
