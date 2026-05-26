/*
  Warnings:

  - You are about to drop the column `jobDescription` on the `Interview` table. All the data in the column will be lost.
  - Added the required column `contextSummary` to the `Interview` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Interview" DROP COLUMN "jobDescription",
ADD COLUMN     "contextSummary" TEXT NOT NULL;
