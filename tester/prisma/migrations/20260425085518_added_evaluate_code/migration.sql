-- CreateTable
CREATE TABLE "EvaluateCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "roundId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "executed" BOOLEAN NOT NULL DEFAULT false,
    "output" TEXT,

    CONSTRAINT "EvaluateCode_pkey" PRIMARY KEY ("id")
);
