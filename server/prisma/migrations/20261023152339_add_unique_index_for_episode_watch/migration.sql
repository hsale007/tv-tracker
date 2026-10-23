/*
  Warnings:

  - A unique constraint covering the columns `[historyItemId,episodeId,watched_at]` on the table `episode_watch` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[historyItemId,season_number,episode_number,watched_at]` on the table `episode_watch` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "episode_watch_episodeId_historyItemId_watched_at_key";

-- CreateIndex
CREATE UNIQUE INDEX "episode_watch_historyItemId_episodeId_watched_at_key" ON "episode_watch"("historyItemId", "episodeId", "watched_at");

-- CreateIndex
CREATE UNIQUE INDEX "episode_watch_historyItemId_season_number_episode_number_wa_key" ON "episode_watch"("historyItemId", "season_number", "episode_number", "watched_at");
