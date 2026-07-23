-- CreateEnum
CREATE TYPE "Status" AS ENUM ('PENDING', 'RUNNING', 'DONE', 'FAILED');

-- AlterTable
ALTER TABLE "ExecuteCode" ADD COLUMN     "status" "Status" NOT NULL DEFAULT 'PENDING';
