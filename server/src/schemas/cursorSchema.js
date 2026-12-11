import * as z from "zod";

const listCursorSchema = z.object({
  id: z.coerce.number().int().positive(),
  createdAt: z.iso.datetime(),
});

const validCursorSchema = z.string().min(1).max(1024).optional();

const watchCursorSchema = z.object({
  id: z.coerce.number().int().positive(),
  watchedAt: z.iso.datetime(),
});

const nextUpCursorSchema = z.object({
  id: z.coerce.number().int().positive(),
  updatedAt: z.iso.datetime(),
});

const recentlyWatchedCursorSchema = z.object({
  movieCursor: watchCursorSchema.nullish(),
  episodeCursor: watchCursorSchema.nullish(),
});

export {
  listCursorSchema,
  validCursorSchema,
  recentlyWatchedCursorSchema,
  watchCursorSchema,
  nextUpCursorSchema,
};
