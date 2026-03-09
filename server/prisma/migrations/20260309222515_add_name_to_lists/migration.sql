/*
  Warnings:

  - Added the required column `name` to the `lists` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "ListType" ADD VALUE 'custom';

-- AlterTable
ALTER TABLE "lists" ADD COLUMN     "name" TEXT NOT NULL;
