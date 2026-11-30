CREATE TABLE "Player" (
  "id" TEXT NOT NULL,
  "telegramId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "level" INTEGER NOT NULL DEFAULT 1,
  "experience" INTEGER NOT NULL DEFAULT 0,
  "moonTokens" INTEGER NOT NULL DEFAULT 120,
  "sparks" INTEGER NOT NULL DEFAULT 5,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Player_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Pet" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL DEFAULT 'Люми',
  "type" TEXT NOT NULL DEFAULT 'Сияние',
  "level" INTEGER NOT NULL DEFAULT 1,
  "hp" INTEGER NOT NULL DEFAULT 30,
  "maxHp" INTEGER NOT NULL DEFAULT 30,
  "playerId" TEXT NOT NULL,
  CONSTRAINT "Pet_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "GameEvent" (
  "id" TEXT NOT NULL,
  "playerId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GameEvent_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Player_telegramId_key" ON "Player"("telegramId");
CREATE UNIQUE INDEX "Pet_playerId_key" ON "Pet"("playerId");
CREATE INDEX "GameEvent_playerId_createdAt_idx" ON "GameEvent"("playerId", "createdAt");
ALTER TABLE "Pet" ADD CONSTRAINT "Pet_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE;
