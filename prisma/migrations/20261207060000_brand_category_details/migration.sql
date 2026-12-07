-- Brand and category details for the admin's full Add / Edit pages.
-- All new columns are optional (or have a default), so existing rows keep working.

-- AlterTable
ALTER TABLE "Brand" ADD COLUMN "seoTitle" TEXT,
ADD COLUMN "seoDescription" TEXT;

-- AlterTable
ALTER TABLE "Category" ADD COLUMN "seoTitle" TEXT,
ADD COLUMN "seoDescription" TEXT,
ADD COLUMN "hsnCode" TEXT,
ADD COLUMN "gstRate" INTEGER,
ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;
