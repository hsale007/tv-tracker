import * as z from "zod";

const watchedAtSchema = z
  .discriminatedUnion("dateOption", [
    z.object({
      dateOption: z.literal("now"),
    }),
    z.object({
      dateOption: z.literal("release"),
    }),
    z.object({
      dateOption: z.literal("custom"),
      watchedAt: z.iso.datetime(),
    }),
  ])
  .optional();

export { watchedAtSchema };
