/*
  Warnings:

  - You are about to drop the column `questionsCount` on the `Interview` table. All the data in the column will be lost.
  - You are about to drop the column `fileUrl` on the `Resume` table. All the data in the column will be lost.
  - You are about to drop the column `publicId` on the `Resume` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Interview" DROP COLUMN "questionsCount",
ADD COLUMN     "jobDescription" TEXT,
ADD COLUMN     "questionCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "resumeId" TEXT;

-- AlterTable
ALTER TABLE "Resume" DROP COLUMN "fileUrl",
DROP COLUMN "publicId";

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE SET NULL ON UPDATE CASCADE;
