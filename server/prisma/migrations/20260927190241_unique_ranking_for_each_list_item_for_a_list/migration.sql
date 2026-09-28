/*
  Warnings:

  - A unique constraint covering the columns `[listId,rank]` on the table `list_items` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "list_items_listId_rank_key" ON "list_items"("listId", "rank");
