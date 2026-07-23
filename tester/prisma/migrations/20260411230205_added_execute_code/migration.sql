-- CreateTable
CREATE TABLE "ExecuteCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "roundId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "executed" BOOLEAN NOT NULL DEFAULT false,
    "output" TEXT,

    CONSTRAINT "ExecuteCode_pkey" PRIMARY KEY ("id")
);
