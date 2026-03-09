/*
  Warnings:

  - You are about to drop the column `episode_count` on the `media` table. All the data in the column will be lost.
  - You are about to drop the column `season_count` on the `media` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "media" DROP COLUMN "episode_count",
DROP COLUMN "season_count",
ADD COLUMN     "poster" TEXT;
