/*
  Warnings:

  - You are about to drop the column `next_episode_id` on the `user_history` table. All the data in the column will be lost.
  - You are about to drop the column `next_episode_number` on the `user_history` table. All the data in the column will be lost.
  - You are about to drop the column `next_episode_season_number` on the `user_history` table. All the data in the column will be lost.
  - You are about to drop the column `next_episode_still_path` on the `user_history` table. All the data in the column will be lost.
  - You are about to drop the column `next_episode_title` on the `user_history` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_history" DROP COLUMN "next_episode_id",
DROP COLUMN "next_episode_number",
DROP COLUMN "next_episode_season_number",
DROP COLUMN "next_episode_still_path",
DROP COLUMN "next_episode_title";

-- CreateTable
CREATE TABLE "show_progress" (
    "id" SERIAL NOT NULL,
    "userHistoryId" TEXT NOT NULL,
    "next_episode_id" INTEGER,
    "next_episode_title" TEXT,
    "next_episode_season_number" INTEGER,
    "next_episode_number" INTEGER,
    "next_episode_still_path" TEXT,
    "caughtUp" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "show_progress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "show_progress_userHistoryId_key" ON "show_progress"("userHistoryId");

-- AddForeignKey
ALTER TABLE "show_progress" ADD CONSTRAINT "show_progress_userHistoryId_fkey" FOREIGN KEY ("userHistoryId") REFERENCES "user_history"("id") ON DELETE CASCADE ON UPDATE CASCADE;
