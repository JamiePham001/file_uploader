/*
  Warnings:

  - You are about to drop the column `path` on the `file` table. All the data in the column will be lost.
  - Added the required column `uid` to the `file` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "file" DROP COLUMN "path",
ADD COLUMN     "uid" TEXT NOT NULL,
ALTER COLUMN "folderId" DROP NOT NULL;
