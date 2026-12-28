-- 2027 신년운세 풀이 캐시
CREATE TABLE "FortuneReading" (
    "key" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "animal" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "sections" JSONB NOT NULL,
    "shareId" TEXT NOT NULL,
    "card" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FortuneReading_pkey" PRIMARY KEY ("key")
);

CREATE UNIQUE INDEX "FortuneReading_shareId_key" ON "FortuneReading"("shareId");
CREATE INDEX "FortuneReading_ipHash_createdAt_idx" ON "FortuneReading"("ipHash", "createdAt");
CREATE INDEX "FortuneReading_createdAt_idx" ON "FortuneReading"("createdAt");

-- 다른 테이블과 같이 서버(Prisma)에서만 읽고 쓴다.
ALTER TABLE "FortuneReading" ENABLE ROW LEVEL SECURITY;
