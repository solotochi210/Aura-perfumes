-- AlterTable
ALTER TABLE "Enquiry" ADD COLUMN "confirmedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Enquiry_confirmedAt_createdAt_idx" ON "Enquiry"("confirmedAt", "createdAt");
