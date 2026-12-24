CREATE TABLE "XmasTree" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pinHash" TEXT NOT NULL,
    "failedLoginCount" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMP(3),
    "greeting" TEXT NOT NULL DEFAULT '',
    "style" TEXT NOT NULL DEFAULT 'pine',
    "topper" TEXT NOT NULL DEFAULT 'star',
    "lights" TEXT NOT NULL DEFAULT 'warm',
    "ornament" TEXT NOT NULL DEFAULT 'ball-red',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "XmasTree_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "XmasCard" (
    "id" TEXT NOT NULL,
    "treeId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "ornament" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "XmasCard_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "XmasTree_name_key" ON "XmasTree"("name");

CREATE INDEX "XmasCard_treeId_idx" ON "XmasCard"("treeId");

ALTER TABLE "XmasCard" ADD CONSTRAINT "XmasCard_treeId_fkey" FOREIGN KEY ("treeId") REFERENCES "XmasTree"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 쇼핑몰 표와 마찬가지로 공개 키(anon)로는 접근하지 못하게 RLS를 켠다. 앱은 Prisma(직접 연결)로만 읽고 쓴다.
ALTER TABLE "XmasTree" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "XmasCard" ENABLE ROW LEVEL SECURITY;
