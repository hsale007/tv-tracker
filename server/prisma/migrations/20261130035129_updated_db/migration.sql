/*
  Warnings:

  - Added the required column `updated_at` to the `media_items` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "media_items" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE INDEX "episode_watch_historyItemId_watched_at_id_idx" ON "episode_watch"("historyItemId", "watched_at", "id");

-- CreateIndex
CREATE INDEX "episode_watch_historyItemId_season_number_watched_at_id_idx" ON "episode_watch"("historyItemId", "season_number", "watched_at", "id");
