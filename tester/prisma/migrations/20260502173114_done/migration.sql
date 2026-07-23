/*
  Warnings:

  - Added the required column `competitionId` to the `ParticipatedCompetition` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ParticipatedCompetition" ADD COLUMN     "competitionId" TEXT NOT NULL;
