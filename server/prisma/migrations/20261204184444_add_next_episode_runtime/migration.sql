/*
  Warnings:

  - You are about to drop the column `nextProgressCheckAt` on the `show_progress` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "show_progress" DROP COLUMN "nextProgressCheckAt",
ADD COLUMN     "next_episode_runtime" INTEGER,
ADD COLUMN     "next_progress_check_at" TIMESTAMP(3);
