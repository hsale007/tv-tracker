import * as z from "zod";

const watchedAtSchema = z.object({
  watchedAt: z.iso.datetime().optional(),
});

export { watchedAtSchema };
