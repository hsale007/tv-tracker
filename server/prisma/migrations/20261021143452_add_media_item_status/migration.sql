-- CreateEnum
CREATE TYPE "ShowStatus" AS ENUM ('returning', 'planned', 'in_production', 'ended', 'cancelled', 'pilot');

-- AlterTable
ALTER TABLE "media_items" ADD COLUMN     "status" "ShowStatus",
ADD COLUMN     "tmdbLastCheckedAt" TIMESTAMP(3);
