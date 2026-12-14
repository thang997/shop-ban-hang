-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "variant" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "category" TEXT,
ADD COLUMN     "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "sizes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "tagline" TEXT;

-- AlterTable
ALTER TABLE "ProductPackage" ADD COLUMN     "compareAtPrice" INTEGER;

