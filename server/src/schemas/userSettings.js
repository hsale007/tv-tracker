import * as z from "zod";

export const userSettingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
});
