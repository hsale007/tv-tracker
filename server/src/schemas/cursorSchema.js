import * as z from "zod";

const listCursorSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  createdAt: z.iso.datetime().optional(),
});

const validCursorSchema = z.string().optional();

const watchCursorSchema = z.object({
  id: z.coerce.number().int().positive(),
  watchedAt: z.iso.datetime(),
});

const nextUpCursorSchema = z.object({
  id: z.coerce.number().int().positive(),
  updatedAt: z.iso.datetime(),
});

const recentlyWatchedCursorSchema = z.object({
  movieCursor: watchCursorSchema.nullable(),
  episodeCursor: watchCursorSchema.nullable(),
});

export {
  listCursorSchema,
  validCursorSchema,
  recentlyWatchedCursorSchema,
  watchCursorSchema,
  nextUpCursorSchema,
};
