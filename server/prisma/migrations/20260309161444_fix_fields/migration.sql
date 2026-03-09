/*
  Warnings:

  - You are about to drop the column `poster` on the `media_item` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "media_item" DROP COLUMN "poster",
ADD COLUMN     "posterPath" TEXT;
