import * as z from "zod";

const typeSchema = z
  .enum(["movie", "movies", "show", "shows", "episode"])
  .transform((type) =>
    type === "shows" ? "show" : type === "movies" ? "movie" : type,
  );

const tmdbIdSlugSchema = z
  .string()
  .max(250)
  .regex(/^[1-9]\d*(?:-[a-z0-9]+)*$/)
  .transform((value) => Number(value.split("-")[0]))
  .pipe(z.number().int().positive().max(Number.MAX_SAFE_INTEGER));

export const mediaItemSchema = z.object({
  type: typeSchema,
  seasonNumber: z.coerce.number().min(0).max(199).optional(),
  episodeNumber: z.coerce.number().min(0).max(1999).optional(),
  tmdbIdSlug: tmdbIdSlugSchema,
});
