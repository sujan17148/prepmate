/*
  Warnings:

  - You are about to drop the column `resumeId` on the `Interview` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Interview" DROP CONSTRAINT "Interview_resumeId_fkey";

-- AlterTable
ALTER TABLE "Interview" DROP COLUMN "resumeId";
