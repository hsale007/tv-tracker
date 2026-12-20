import * as z from "zod";

export const discoveryListSchema = z.object({
  listSlug: z.string().min(1),
  listMediaType: z.enum(["movies", "shows", "media", "show", "movie"]),
  time: z.enum(["week", "day", "month", "year"]).optional(),
});

export const discoverPaginationSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
});

export const collectionSchema = z.object({
  collectionId: z.coerce.number().int().positive(),
});

export const mediaItemSchema = z.object({
  mediaType: z.enum(["movie", "show"]),
  tmdbId: z.coerce.number().int().positive(),
  seasonNumber: z.coerce.number().int().positive().optional(),
  episodeNumber: z.coerce.number().int().positive().optional(),
});
