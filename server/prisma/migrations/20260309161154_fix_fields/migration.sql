/*
  Warnings:

  - You are about to drop the `media_items` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `watchlist_items` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "watchlist_items" DROP CONSTRAINT "watchlist_items_mediaId_fkey";

-- DropForeignKey
ALTER TABLE "watchlist_items" DROP CONSTRAINT "watchlist_items_watchlistId_fkey";

-- DropTable
DROP TABLE "media_items";

-- DropTable
DROP TABLE "watchlist_items";

-- CreateTable
CREATE TABLE "watchlist_item" (
    "id" SERIAL NOT NULL,
    "watchlistId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "watchlist_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_item" (
    "id" TEXT NOT NULL,
    "type" "Type" NOT NULL,
    "tmdbId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "release_date" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "poster" TEXT,

    CONSTRAINT "media_item_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "watchlist_item_watchlistId_mediaId_key" ON "watchlist_item"("watchlistId", "mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "media_item_tmdbId_key" ON "media_item"("tmdbId");

-- CreateIndex
CREATE UNIQUE INDEX "media_item_type_slug_key" ON "media_item"("type", "slug");

-- AddForeignKey
ALTER TABLE "watchlist_item" ADD CONSTRAINT "watchlist_item_watchlistId_fkey" FOREIGN KEY ("watchlistId") REFERENCES "watchlist"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watchlist_item" ADD CONSTRAINT "watchlist_item_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media_item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
