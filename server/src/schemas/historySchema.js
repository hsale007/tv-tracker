import * as z from "zod";

const timeZoneSchema = z.string().refine(
  (timeZone) => {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone });
      return true;
    } catch {
      return false;
    }
  },
  {
    message: "Invalid timezone",
  },
);

const watchedAtSchema = z
  .discriminatedUnion("dateOption", [
    z.object({
      dateOption: z.literal("now"),
      timeZone: timeZoneSchema,
    }),
    z.object({
      dateOption: z.literal("release"),
      timeZone: timeZoneSchema,
    }),
    z.object({
      dateOption: z.literal("custom"),
      watchedAt: z.iso.datetime(),
      timeZone: timeZoneSchema,
    }),
  ])
  .nullish();

export { watchedAtSchema };
