/*
  Warnings:

  - A unique constraint covering the columns `[historyItemId,watched_at]` on the table `watch_item` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "watch_item_historyItemId_watched_at_key" ON "watch_item"("historyItemId", "watched_at");
