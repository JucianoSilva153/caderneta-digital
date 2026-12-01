/*
  Warnings:

  - The values [COORDENADOR,FUNCIONARIO] on the enum `UserType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `userId` on the `Incident` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name,courseId]` on the table `Grade` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UserType_new" AS ENUM ('ADMIN', 'COORDINATOR', 'EMPLOYEE');
ALTER TABLE "public"."User" ALTER COLUMN "profile" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "profile" TYPE "UserType_new" USING ("profile"::text::"UserType_new");
ALTER TYPE "UserType" RENAME TO "UserType_old";
ALTER TYPE "UserType_new" RENAME TO "UserType";
DROP TYPE "public"."UserType_old";
ALTER TABLE "User" ALTER COLUMN "profile" SET DEFAULT 'EMPLOYEE';
COMMIT;

-- DropForeignKey
ALTER TABLE "Incident" DROP CONSTRAINT "Incident_userId_fkey";

-- DropIndex
DROP INDEX "Grade_id_name_courseId_key";

-- AlterTable
ALTER TABLE "Incident" DROP COLUMN "userId";

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "profile" SET DEFAULT 'EMPLOYEE';

-- CreateIndex
CREATE UNIQUE INDEX "Grade_name_courseId_key" ON "Grade"("name", "courseId");
