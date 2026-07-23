-- CreateTable
CREATE TABLE "ExecuteCodeIde" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'python',
    "executed" BOOLEAN NOT NULL DEFAULT false,
    "status" "Status" NOT NULL DEFAULT 'PENDING',
    "output" TEXT,

    CONSTRAINT "ExecuteCodeIde_pkey" PRIMARY KEY ("id")
);
