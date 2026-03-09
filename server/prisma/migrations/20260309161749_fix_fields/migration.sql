/*
  Warnings:

  - You are about to drop the `media_item` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `watchlist_item` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "watchlist_item" DROP CONSTRAINT "watchlist_item_mediaId_fkey";

-- DropForeignKey
ALTER TABLE "watchlist_item" DROP CONSTRAINT "watchlist_item_watchlistId_fkey";

-- DropTable
DROP TABLE "media_item";

-- DropTable
DROP TABLE "watchlist_item";

-- CreateTable
CREATE TABLE "watchlist_items" (
    "id" SERIAL NOT NULL,
    "watchlistId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "watchlist_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_items" (
    "id" TEXT NOT NULL,
    "type" "Type" NOT NULL,
    "tmdbId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "release_date" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "posterPath" TEXT,

    CONSTRAINT "media_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "watchlist_items_watchlistId_mediaId_key" ON "watchlist_items"("watchlistId", "mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "media_items_tmdbId_key" ON "media_items"("tmdbId");

-- CreateIndex
CREATE UNIQUE INDEX "media_items_type_slug_key" ON "media_items"("type", "slug");

-- AddForeignKey
ALTER TABLE "watchlist_items" ADD CONSTRAINT "watchlist_items_watchlistId_fkey" FOREIGN KEY ("watchlistId") REFERENCES "watchlist"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watchlist_items" ADD CONSTRAINT "watchlist_items_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
