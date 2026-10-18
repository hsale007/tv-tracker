/*
  Warnings:

  - A unique constraint covering the columns `[episodeId,userHistoryId,watched_at]` on the table `episode_watch` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "user_history" ADD COLUMN     "next_episode_still_path" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "episode_watch_episodeId_userHistoryId_watched_at_key" ON "episode_watch"("episodeId", "userHistoryId", "watched_at");
