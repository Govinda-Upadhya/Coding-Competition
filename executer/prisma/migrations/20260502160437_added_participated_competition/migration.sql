-- CreateTable
CREATE TABLE "ParticipatedCompetition" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "CompetitionType" NOT NULL DEFAULT 'DSA',
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ParticipatedCompetition_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ParticipatedCompetition" ADD CONSTRAINT "ParticipatedCompetition_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
