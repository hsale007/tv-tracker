/*
  Warnings:

  - A unique constraint covering the columns `[type,slug]` on the table `media` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `tmdbId` on the `media` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "media" DROP COLUMN "tmdbId",
ADD COLUMN     "tmdbId" INTEGER NOT NULL,
ALTER COLUMN "season_count" SET DEFAULT 0,
ALTER COLUMN "episode_count" SET DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "media_tmdbId_key" ON "media"("tmdbId");

-- CreateIndex
CREATE UNIQUE INDEX "media_type_slug_key" ON "media"("type", "slug");
