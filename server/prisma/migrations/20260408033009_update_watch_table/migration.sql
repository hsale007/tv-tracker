/*
  Warnings:

  - You are about to drop the `watch` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "watch" DROP CONSTRAINT "watch_userHistoryId_fkey";

-- DropTable
DROP TABLE "watch";

-- CreateTable
CREATE TABLE "watch_item" (
    "id" SERIAL NOT NULL,
    "userHistoryId" TEXT NOT NULL,
    "watched_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "watch_item_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "watch_item" ADD CONSTRAINT "watch_item_userHistoryId_fkey" FOREIGN KEY ("userHistoryId") REFERENCES "user_history"("id") ON DELETE CASCADE ON UPDATE CASCADE;
