-- 2027 새해 다짐 낙서 벽
CREATE TABLE "ResolutionNote" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "font" TEXT NOT NULL,
    "x" INTEGER NOT NULL,
    "y" INTEGER NOT NULL,
    "rotation" INTEGER NOT NULL DEFAULT 0,
    "cheers" INTEGER NOT NULL DEFAULT 0,
    "pinHash" TEXT NOT NULL,
    "failedPinCount" INTEGER NOT NULL DEFAULT 0,
    "pinLockedUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResolutionNote_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ResolutionNote_createdAt_idx" ON "ResolutionNote"("createdAt");

-- 다른 테이블과 같이 서버(Prisma)에서만 읽고 쓴다.
ALTER TABLE "ResolutionNote" ENABLE ROW LEVEL SECURITY;
