/*
  Warnings:

  - A unique constraint covering the columns `[tmdbId,type]` on the table `media_items` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "media_items_tmdbId_type_key" ON "media_items"("tmdbId", "type");
