/*
  Warnings:

  - You are about to drop the column `userHistoryId` on the `episode_watch` table. All the data in the column will be lost.
  - You are about to drop the column `userHistoryId` on the `show_progress` table. All the data in the column will be lost.
  - You are about to drop the column `userHistoryId` on the `watch_item` table. All the data in the column will be lost.
  - You are about to drop the `user_history` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[episodeId,historyItemId,watched_at]` on the table `episode_watch` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[historyItemId]` on the table `show_progress` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `historyItemId` to the `episode_watch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `historyItemId` to the `show_progress` table without a default value. This is not possible if the table is not empty.
  - Added the required column `historyItemId` to the `watch_item` table without a default value. This is not possible if the table is not empty.

*/

-- AlterTable
ALTER TABLE "episode_watch" RENAME COLUMN "userHistoryId" TO "historyItemId" ;

-- AlterTable
ALTER TABLE "show_progress" RENAME COLUMN "userHistoryId" TO "historyItemId" ;

-- AlterTable
ALTER TABLE "watch_item" RENAME COLUMN "userHistoryId" TO "historyItemId" ;

-- DropTable
ALTER TABLE "user_history" RENAME TO "history_items";


-- RenameForeignKey
ALTER TABLE "episode_watch" RENAME CONSTRAINT "episode_watch_userHistoryId_fkey" TO "episode_watch_historyItemId_fkey";

-- RenameForeignKey
ALTER TABLE "show_progress" RENAME CONSTRAINT "show_progress_userHistoryId_fkey" TO  "show_progress_historyItemId_fkey";

-- RenameForeignKey
ALTER TABLE "history_items" RENAME CONSTRAINT "user_history_mediaId_fkey" TO "history_items_mediaId_fkey";

-- RenameForeignKey
ALTER TABLE "history_items" RENAME CONSTRAINT "user_history_userId_fkey" TO "history_items_userId_fkey";

-- RenameForeignKey
ALTER TABLE "watch_item" RENAME CONSTRAINT "watch_item_userHistoryId_fkey" TO "watch_item_historyItemId_fkey";

-- DropIndex
ALTER INDEX "episode_watch_episodeId_userHistoryId_watched_at_key" RENAME TO "episode_watch_episodeId_historyItemId_watched_at_key";

-- DropIndex
ALTER INDEX "show_progress_userHistoryId_key" RENAME TO "show_progress_historyItemId_key";

ALTER INDEX "user_history_userId_mediaId_key" RENAME TO "history_items_userId_mediaId_key";


ALTER TABLE "history_items"
RENAME CONSTRAINT "user_history_pkey"
TO "history_items_pkey";