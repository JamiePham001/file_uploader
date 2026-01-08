/*
  Warnings:

  - You are about to drop the column `secureUrl` on the `file` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "file" DROP COLUMN "secureUrl",
ADD COLUMN     "cloudData" JSONB NOT NULL DEFAULT '[]';
