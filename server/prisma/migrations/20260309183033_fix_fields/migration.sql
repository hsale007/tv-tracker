-- DropForeignKey
ALTER TABLE "watchlist_items" DROP CONSTRAINT "watchlist_items_watchlistId_fkey";

-- AlterTable
ALTER TABLE "watchlist_items" ADD COLUMN     "rank" INTEGER NOT NULL DEFAULT 1;

-- AddForeignKey
ALTER TABLE "watchlist_items" ADD CONSTRAINT "watchlist_items_watchlistId_fkey" FOREIGN KEY ("watchlistId") REFERENCES "watchlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
