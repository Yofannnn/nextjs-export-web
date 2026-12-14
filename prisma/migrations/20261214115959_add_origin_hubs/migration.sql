-- CreateTable
CREATE TABLE "origin_hubs" (
    "id" TEXT NOT NULL,
    "zone" JSONB NOT NULL,
    "name" JSONB NOT NULL,
    "area" JSONB NOT NULL,
    "items" JSONB NOT NULL,
    "icon" TEXT NOT NULL,
    "tone" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "origin_hubs_pkey" PRIMARY KEY ("id")
);
