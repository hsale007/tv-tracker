import * as z from "zod";

export const userSettingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  spoilerSettings: z
    .object({
      spoilerLevel: z.enum(["full", "custom", "none"]),
      hideEpisodeImage: z.boolean(),
      hideEpisodeOverview: z.boolean(),
    })
    .partial()
    .optional(),
});
