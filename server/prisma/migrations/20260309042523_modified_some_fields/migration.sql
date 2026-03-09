/*
  Warnings:

  - You are about to drop the column `year` on the `media` table. All the data in the column will be lost.
  - Added the required column `release_date` to the `media` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "media" DROP COLUMN "year",
ADD COLUMN     "release_date" TEXT NOT NULL;
