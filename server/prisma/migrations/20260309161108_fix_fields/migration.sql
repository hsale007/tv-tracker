/*
  Warnings:

  - You are about to drop the `media` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[watchlistId,mediaId]` on the table `watchlist_items` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "watchlist_items" DROP CONSTRAINT "watchlist_items_mediaId_fkey";

-- DropTable
DROP TABLE "media";

-- CreateTable
CREATE TABLE "media_items" (
    "id" TEXT NOT NULL,
    "type" "Type" NOT NULL,
    "tmdbId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "release_date" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "poster" TEXT,

    CONSTRAINT "media_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "media_items_tmdbId_key" ON "media_items"("tmdbId");

-- CreateIndex
CREATE UNIQUE INDEX "media_items_type_slug_key" ON "media_items"("type", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "watchlist_items_watchlistId_mediaId_key" ON "watchlist_items"("watchlistId", "mediaId");

-- AddForeignKey
ALTER TABLE "watchlist_items" ADD CONSTRAINT "watchlist_items_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
