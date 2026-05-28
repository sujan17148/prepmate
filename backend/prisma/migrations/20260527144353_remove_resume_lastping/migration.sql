/*
  Warnings:

  - You are about to drop the column `lastPingAt` on the `Interview` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "idx_interviews_in_progress";

-- AlterTable
ALTER TABLE "Interview" DROP COLUMN "lastPingAt";
