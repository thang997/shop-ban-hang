-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "isEmail" BOOLEAN NOT NULL DEFAULT false,
    "name" TEXT,
    "message" TEXT,
    "productId" TEXT,
    "doneAt" TIMESTAMP(3),
    "utmSource" TEXT,
    "utmCampaign" TEXT,
    "sourceUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lead_doneAt_createdAt_idx" ON "Lead"("doneAt", "createdAt");

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

