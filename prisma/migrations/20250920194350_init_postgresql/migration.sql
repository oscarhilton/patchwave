/*
  Warnings:

  - You are about to drop the column `contentType` on the `assets` table. All the data in the column will be lost.
  - You are about to drop the column `filename` on the `assets` table. All the data in the column will be lost.
  - You are about to drop the column `isPublic` on the `assets` table. All the data in the column will be lost.
  - You are about to drop the column `s3Bucket` on the `assets` table. All the data in the column will be lost.
  - You are about to drop the column `s3Key` on the `assets` table. All the data in the column will be lost.
  - You are about to drop the column `sizeBytes` on the `assets` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `export_jobs` table. All the data in the column will be lost.
  - You are about to drop the column `permissions` on the `graphs` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `graphs` table. All the data in the column will be lost.
  - Added the required column `mimeType` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `size` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `url` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ownerId` to the `export_jobs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `graphs` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."export_jobs" DROP CONSTRAINT "export_jobs_userId_fkey";

-- DropIndex
DROP INDEX "public"."assets_contentType_idx";

-- DropIndex
DROP INDEX "public"."assets_isPublic_idx";

-- DropIndex
DROP INDEX "public"."export_jobs_userId_idx";

-- AlterTable
ALTER TABLE "public"."assets" DROP COLUMN "contentType",
DROP COLUMN "filename",
DROP COLUMN "isPublic",
DROP COLUMN "s3Bucket",
DROP COLUMN "s3Key",
DROP COLUMN "sizeBytes",
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "mimeType" TEXT NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "size" INTEGER NOT NULL,
ADD COLUMN     "type" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "url" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."export_jobs" DROP COLUMN "userId",
ADD COLUMN     "ownerId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."graphs" DROP COLUMN "permissions",
DROP COLUMN "title",
ADD COLUMN     "isPublic" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "tags" JSONB NOT NULL DEFAULT '[]';

-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "password" TEXT,
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'viewer';

-- DropEnum
DROP TYPE "public"."ExportFormat";

-- DropEnum
DROP TYPE "public"."ExportJobStatus";

-- DropEnum
DROP TYPE "public"."ExportQuality";

-- DropEnum
DROP TYPE "public"."UserRole";

-- CreateTable
CREATE TABLE "public"."nodes" (
    "id" TEXT NOT NULL,
    "graphId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "position" JSONB NOT NULL,
    "data" JSONB,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."edges" (
    "id" TEXT NOT NULL,
    "graphId" TEXT NOT NULL,
    "sourceNodeId" TEXT NOT NULL,
    "targetNodeId" TEXT NOT NULL,
    "type" TEXT,
    "data" JSONB,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "edges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."accounts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."sessions" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."verification_tokens" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE INDEX "nodes_graphId_idx" ON "public"."nodes"("graphId");

-- CreateIndex
CREATE INDEX "nodes_type_idx" ON "public"."nodes"("type");

-- CreateIndex
CREATE INDEX "edges_graphId_idx" ON "public"."edges"("graphId");

-- CreateIndex
CREATE INDEX "edges_sourceNodeId_idx" ON "public"."edges"("sourceNodeId");

-- CreateIndex
CREATE INDEX "edges_targetNodeId_idx" ON "public"."edges"("targetNodeId");

-- CreateIndex
CREATE UNIQUE INDEX "edges_sourceNodeId_targetNodeId_key" ON "public"."edges"("sourceNodeId", "targetNodeId");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_provider_providerAccountId_key" ON "public"."accounts"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_sessionToken_key" ON "public"."sessions"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_token_key" ON "public"."verification_tokens"("token");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_identifier_token_key" ON "public"."verification_tokens"("identifier", "token");

-- CreateIndex
CREATE INDEX "assets_type_idx" ON "public"."assets"("type");

-- CreateIndex
CREATE INDEX "export_jobs_ownerId_idx" ON "public"."export_jobs"("ownerId");

-- CreateIndex
CREATE INDEX "graphs_isPublic_idx" ON "public"."graphs"("isPublic");

-- AddForeignKey
ALTER TABLE "public"."nodes" ADD CONSTRAINT "nodes_graphId_fkey" FOREIGN KEY ("graphId") REFERENCES "public"."graphs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."edges" ADD CONSTRAINT "edges_graphId_fkey" FOREIGN KEY ("graphId") REFERENCES "public"."graphs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."edges" ADD CONSTRAINT "edges_sourceNodeId_fkey" FOREIGN KEY ("sourceNodeId") REFERENCES "public"."nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."edges" ADD CONSTRAINT "edges_targetNodeId_fkey" FOREIGN KEY ("targetNodeId") REFERENCES "public"."nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."export_jobs" ADD CONSTRAINT "export_jobs_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."accounts" ADD CONSTRAINT "accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sessions" ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
