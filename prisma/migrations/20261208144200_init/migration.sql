-- CreateTable
CREATE TABLE "Game" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "steamAppId" INTEGER,
    "releaseYear" INTEGER NOT NULL,
    "developer" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "genres" TEXT[],
    "tags" TEXT[],
    "modes" TEXT[],
    "description" TEXT NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,
    "popular" BOOLEAN NOT NULL,
    "playableOn" TEXT NOT NULL,
    "recommendedTier" TEXT,
    "requiresSSD" BOOLEAN NOT NULL,
    "requirements" JSONB NOT NULL,
    "source" TEXT NOT NULL,
    "specsVerified" BOOLEAN NOT NULL,

    CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HardwareTier" (
    "id" SERIAL NOT NULL,
    "field" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tier" INTEGER NOT NULL,

    CONSTRAINT "HardwareTier_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Game_steamAppId_key" ON "Game"("steamAppId");

-- CreateIndex
CREATE INDEX "HardwareTier_field_idx" ON "HardwareTier"("field");

-- CreateIndex
CREATE UNIQUE INDEX "HardwareTier_field_name_key" ON "HardwareTier"("field", "name");
